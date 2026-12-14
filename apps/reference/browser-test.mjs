import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { mkdir } from "node:fs/promises";
import { chromium } from "playwright";
import { verifyIntelligence } from "./intelligence-browser.mjs";
import { pageWidthFor, routePatterns } from "./page-patterns.ts";
import { routes } from "./routes.ts";

/** A command must not proceed: either a real prerequisite keeps it unavailable, or it stays available and
 * explains missing or invalid input on the field (Brentwood form practice). */
async function assertHeld(button) {
  if (await button.isDisabled()) return;
  await button.click();
  // An invalid control, or a field-level error for a choice group (checkbox cards have no single control).
  await button.page().locator("[aria-invalid=true], p[role=alert].text-destructive").first().waitFor({ timeout: 5000 });
}

// BRENTWOOD_REFERENCE_PORT overrides the preview port when 4174 is already in use.
const port = process.env.BRENTWOOD_REFERENCE_PORT ?? "4174";
const origin = "http://127.0.0.1:" + port;
const server = spawn(
  process.execPath,
  [
    "node_modules/vite/bin/vite.js",
    "preview",
    "--config",
    "apps/reference/vite.config.ts",
    "--host",
    "127.0.0.1",
    "--port",
    port,
    "--strictPort",
  ],
  { stdio: "inherit" },
);
// Independent journeys: each runs in a fresh browser context (empty storage) with its own setup,
// and a failure is recorded without stopping the others. BRENTWOOD_REFERENCE_JOURNEYS=name,name
// runs a subset. Failure evidence: artifacts/reference-application/failure-<journey>.png.
let browser;
let context;
let page;
let external = [];
let errors = [];
const requestedJourneys = process.env.BRENTWOOD_REFERENCE_JOURNEYS?.split(",").filter(Boolean);
try {
  let ready = false;
  for (let attempt = 0; attempt < 60; attempt++) {
    try {
      if ((await fetch(origin)).ok) {
        ready = true;
        break;
      }
    } catch {
      // Preview has not started yet.
    }
    if (server.exitCode !== null) break;
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  assert.ok(ready, "Static preview did not start");

  browser = await chromium.launch();
  await mkdir("artifacts/reference-application", { recursive: true });
  async function verifySurface(name, shell = true) {
    await page.getByRole("main").waitFor();
    assert.equal(await page.locator("[data-product-shell]").count(), shell ? 1 : 0);
    assert.equal(await page.getByRole("main").count(), 1);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
    await page.evaluate(() => document.fonts.ready);
    // A viewport change reaches media queries on the next frame.
    await page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done()))));
    // Route transitions can detach the previously located main before computed styles are read.
    // Wait for a connected, rendered landmark with resolved geometry; still enforce the exact gutter.
    const geometryHandle = await page.waitForFunction(() => {
      const main = document.querySelector("main");
      if (!main?.isConnected || !main.getClientRects().length) return false;
      if (!main.classList.contains("can-page")) return { applies: false };
      const style = getComputedStyle(main);
      const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
      const padding = [style.paddingTop, style.paddingLeft, style.paddingRight].map(Number.parseFloat);
      if (!Number.isFinite(rem) || !padding.every(Number.isFinite)) return false;
      return { applies: true, edge: window.innerWidth < 640 ? 0.75 * rem : rem, padding };
    });
    const geometry = await geometryHandle.jsonValue();
    await geometryHandle.dispose();
    if (geometry.applies) {
      assert.ok(
        geometry.padding.every((padding) => Math.abs(padding - geometry.edge) < 0.5),
        name + " shared page edges: " + JSON.stringify(geometry),
      );
    }
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.screenshot({ path: "artifacts/reference-application/" + name + ".png", fullPage: true });
  }
  async function expectMetric(scope, label, value) {
    const card = scope.locator("[data-metric-emphasis]").filter({
      has: page.getByText(label, { exact: true }),
    });
    await card.getByText(String(value), { exact: true }).waitFor();
    assert.equal(await card.count(), 1);
  }
  async function assertPageArrival() {
    await page.waitForFunction(() => window.scrollY <= 1 && window.scrollX <= 1);
  }
  async function resetFixture() {
    await page.evaluate(() => {
      localStorage.clear();
      sessionStorage.removeItem("brentwood-reference:guidance:session");
      sessionStorage.setItem("brentwood-reference:persona", "dashboard");
    });
    await page.goto(origin + "/#/");
    await page.reload();
    await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
  }
  async function clickCredentialArtwork(card) {
    const artwork = card.locator("[data-credential-artwork]");
    await artwork.scrollIntoViewIfNeeded();
    const bounds = await artwork.boundingBox();
    assert.ok(bounds);
    const point = { x: bounds.x + bounds.width / 2, y: bounds.y + bounds.height / 2 };
    const hitHref = await page.evaluate(
      ({ x, y }) => document.elementFromPoint(x, y)?.closest("a")?.getAttribute("href"),
      point,
    );
    assert.match(hitHref ?? "", /^#\/learning\/credentials\?record=/);
    await page.mouse.click(point.x, point.y);
  }
  async function openJourney(signedIn) {
    context = await browser.newContext({ viewport: { width: 1440, height: 900 } });
    page = await context.newPage();
    external = [];
    errors = [];
    await page.route("**/*", async (route) => {
      const url = new URL(route.request().url());
      if (url.origin !== origin) {
        external.push(url.href);
        await route.abort();
      } else {
        await route.continue();
      }
    });
    page.on("pageerror", (error) => errors.push(error.message));
    if (signedIn) {
      // Signed-in journeys start from the same seeded fixture with the dashboard persona.
      // The public journey exercises the sign-in form; the others start from its signed-in session.
      await page.goto(origin + "/#/");
      await page.evaluate(() => sessionStorage.setItem("brentwood-reference:active-session", "active"));
      await resetFixture();
    }
  }
  const journeys = [
    {
      // Owner gate: establish and staff an institution from a blank slate through the UI only, with
      // validation, independent records, organization scope, lifecycle exceptions and reload persistence.
      name: "blank-slate-institution",
      signedIn: false,
      run: async () => {
        await page.goto(origin + "/#/");
        await page.getByRole("button", { name: "Create a site", exact: true }).click();
        await page.getByLabel("Access code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        const createOrganization = page.getByRole("dialog", { name: "Create organization" });
        await createOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await createOrganization.getByText("Enter the organization name.", { exact: true }).waitFor();
        await createOrganization.getByLabel("Organization name").fill("Community Learning Network");
        await createOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await createOrganization.getByText("An organization with this name already exists.", { exact: true }).waitFor();
        await createOrganization.getByLabel("Organization name").fill("Harbor Learning Collective");
        await createOrganization.getByLabel("Organization type").selectOption("Nonprofit learning organization");
        await createOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1");
        await page.getByRole("heading", { name: "Harbor Learning Collective", level: 1 }).waitFor();
        const addSite = async (name, zone) => {
          await page.goto(origin + "/#/organizations/org-1?tab=sites");
          await page.getByRole("button", { name: "Add site", exact: true }).click();
          const dialog = page.getByRole("dialog", { name: "Add site" });
          await dialog.getByLabel("Site name").fill(name);
          await dialog.getByLabel("Time zone").selectOption(zone);
          await dialog.getByRole("button", { name: "Add site", exact: true }).click();
          await page.getByRole("heading", { name, level: 1 }).waitFor();
        };
        await addSite("Harbor Main Campus", "America/Chicago");
        await addSite("Harbor Annex", "America/New_York");
        await page.goto(origin + "/#/organizations/org-1?tab=sites");
        await page.getByRole("button", { name: "Add site", exact: true }).click();
        const duplicate = page.getByRole("dialog", { name: "Add site" });
        await duplicate.getByLabel("Site name").fill("harbor annex");
        await duplicate.getByRole("button", { name: "Add site", exact: true }).click();
        await duplicate.getByText("This organization already has a site with this name.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Close Add site" }).click();
        await page.reload();
        const sites = page.getByRole("table", { name: "Sites" });
        await sites.getByRole("row", { name: /Harbor Main Campus.*America\/Chicago.*Active/ }).waitFor();
        await sites.getByRole("row", { name: /Harbor Annex.*America\/New_York.*Active/ }).waitFor();
        assert.equal(await sites.getByRole("row").count(), 3);

        // Staff the main campus from its site record; access stays inside the organization.
        await sites.getByRole("link", { name: "Harbor Main Campus", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/sites/site-1");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        const invite = page.getByRole("dialog", { name: "Invite staff" });
        assert.deepEqual(await invite.getByLabel("Site").locator("option").allTextContents(), [
          "Harbor Main Campus · Harbor Learning Collective",
          "Harbor Annex · Harbor Learning Collective",
        ]);
        await invite.getByRole("textbox", { name: "Full name" }).fill("Priya Natarajan");
        await invite.getByRole("textbox", { name: "Email address" }).fill("priya@harbor.example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Instructor");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await page.goto(origin + "/#/organizations/org-1");
        await page.getByRole("link", { name: "People directory", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/people");
        const people = page.getByRole("table", { name: "People" });
        const priya = people.getByRole("row", {
          name: /Priya Natarajan.*Instructor.*Harbor Main Campus.*Invitation sent/,
        });
        await priya.waitFor();
        assert.equal(
          await people.getByText("Jordan Williams").count(),
          0,
          "community people stay in their organization",
        );
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await people.getByRole("button", { name: "Actions for Priya Natarajan", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await people.getByRole("row", { name: /Priya Natarajan.*Instructor.*Harbor Main Campus.*Active/ }).waitFor();
        await page.reload();
        await people.getByRole("row", { name: /Priya Natarajan.*Active/ }).waitFor();
        await page.goto(origin + "/#/organizations/community/people");
        await page.getByRole("table", { name: "People" }).waitFor();
        assert.equal(await page.getByText("Priya Natarajan").count(), 0, "Harbor staff are not community people");

        // An independent educator can affiliate with the created site: invitation, onboarding and acceptance.
        await page.goto(origin + "/#/organizations/community/sites/center/faculty");
        await page.getByLabel("Host site").selectOption({ label: "Harbor Main Campus" });
        await page.getByRole("button", { name: "Invite independent faculty" }).click();
        const facultyIntake = async (title, label, note, checks) => {
          const dialog = page.getByRole("dialog", { name: title });
          await dialog.getByRole("textbox", { name: label }).fill(note);
          for (const check of checks) await dialog.getByRole("checkbox", { name: check }).check();
          await dialog.getByRole("button", { name: "Review details", exact: true }).click();
        };
        await facultyIntake("Faculty invitation", "Selection and interview notes", "Harbor interview", [
          "Review role and delivery needs",
          "Review candidate qualifications",
          "Review interview and references",
        ]);
        await page.getByRole("button", { name: "Send faculty invitation" }).click();
        await page.getByRole("button", { name: "Open educator view" }).click();
        await page.getByRole("heading", { name: "My affiliations", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Review faculty invitation" }).click();
        await facultyIntake("Faculty onboarding", "Orientation and availability notes", "Harbor orientation", [
          "Review faculty responsibilities",
          "Acknowledge orientation and safeguarding requirements",
        ]);
        await page.getByRole("button", { name: "Accept faculty invitation" }).click();
        await page.reload();
        assert.equal(await page.getByText("active", { exact: true }).count(), 1, "active at Harbor Main Campus only");
        await page.getByRole("button", { name: "Manage offerings", exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/offerings");
        assert.ok(
          (await page.getByLabel("Host site").locator("option").allTextContents()).includes("Harbor Main Campus"),
        );

        // The created site has its own Launch Studio conversation and site destinations.
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        await page.getByRole("link", { name: "Launch Studio", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/sites/site-1/launch");
        await page.getByRole("heading", { name: "Let’s bring your vision to life." }).waitFor();
        await page.getByText("Harbor Main Campus", { exact: true }).first().waitFor();
        await page.getByRole("textbox", { name: "Share your ideas, notes or links" }).fill("Harbor evening skills");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.reload();
        await page.getByText("Harbor evening skills", { exact: true }).first().waitFor();
        await page.getByRole("link", { name: "People & hiring", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/sites/site-1/launch?section=people");
        await page.getByRole("link", { name: "Site staff", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/sites/site-1?tab=staff");
        await page.goto(origin + "/#/organizations/community/sites/center/launch");
        await page.getByRole("heading", { name: "Let’s bring your vision to life." }).waitFor();
        assert.equal(await page.getByText("Harbor evening skills").count(), 0, "each site has its own conversation");
        await page.goto(origin + "/#/organizations/community/sites/site-1/launch");
        await page
          .getByRole("heading", { name: "Site unavailable." })
          .or(page.getByText("Site unavailable."))
          .first()
          .waitFor();

        // A site with active staff keeps operating; once access ends it can be archived, then reopened.
        await page.goto(origin + "/#/organizations/org-1/sites/site-1?tab=staff");
        await page.getByRole("link", { name: "Priya Natarajan" }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Archive site", exact: true }).isDisabled(), true);
        await page.goto(origin + "/#/organizations/org-1/people");
        await people.getByRole("button", { name: "Actions for Priya Natarajan", exact: true }).click();
        await page.getByRole("menuitem", { name: "Deactivate site access", exact: true }).click();
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        await page.getByRole("button", { name: "Archive site", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Archive site" })
          .getByRole("button", { name: "Archive site", exact: true })
          .click();
        await page.reload();
        await page.getByRole("button", { name: "Reopen site", exact: true }).waitFor();
        await page.getByText("Staff and new learning are closed. History is kept.", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/org-1/people");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        assert.deepEqual(await invite.getByLabel("Site").locator("option").allTextContents(), [
          "Harbor Annex · Harbor Learning Collective",
        ]);
        await page.getByRole("button", { name: "Close Invite staff" }).click();
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        await page.getByRole("button", { name: "Reopen site", exact: true }).click();
        await page.reload();
        await page.getByRole("button", { name: "Archive site", exact: true }).waitFor();
        // Reactivate the original instructor and onboard a second instructor at the independent Annex.
        await page.goto(origin + "/#/organizations/org-1/people");
        await page.getByRole("button", { name: "Actions for Priya Natarajan", exact: true }).click();
        await page.getByRole("menuitem", { name: "Reactivate site access", exact: true }).click();
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Mateo Reyes");
        await invite.getByRole("textbox", { name: "Email address" }).fill("mateo@harbor.example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Instructor");
        await invite.getByLabel("Site").selectOption("site-2");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await page.getByRole("button", { name: "Actions for Mateo Reyes", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await page.getByRole("row", { name: /Mateo Reyes.*Instructor.*Harbor Annex.*Active/ }).waitFor();

        // Create an organization-owned assisted learner before the second institution exists.
        await page.getByRole("button", { name: "Add learner", exact: true }).click();
        const harborLearner = page.getByRole("dialog", { name: "Add learner", exact: true });
        await harborLearner.getByRole("textbox", { name: "Full name" }).fill("Riley Harbor");
        await harborLearner.getByRole("button", { name: "Add learner", exact: true }).click();
        await page.getByRole("row", { name: /Riley Harbor.*Learner/ }).waitFor();
        await page.reload();
        await page.getByRole("row", { name: /Riley Harbor.*Learner/ }).waitFor();

        // Sites are renamed within their organization; the rename reaches staffing choices after reload.
        await page.goto(origin + "/#/organizations/org-1/sites/site-2");
        await page.getByRole("button", { name: "Edit site", exact: true }).click();
        const editSite = page.getByRole("dialog", { name: "Edit site" });
        await editSite.getByLabel("Site name").fill("harbor main campus");
        await editSite.getByRole("button", { name: "Save site", exact: true }).click();
        await editSite.getByText("This organization already has a site with this name.", { exact: true }).waitFor();
        await editSite.getByLabel("Site name").fill("Harbor Waterfront Annex");
        await editSite.getByLabel("Site type").selectOption("Community venue");
        await editSite.getByRole("button", { name: "Save site", exact: true }).click();
        await page.reload();
        await page.getByRole("heading", { name: "Harbor Waterfront Annex", level: 1 }).waitFor();
        await page.getByText("Community venue", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        assert.deepEqual(await invite.getByLabel("Site").locator("option").allTextContents(), [
          "Harbor Main Campus · Harbor Learning Collective",
          "Harbor Waterfront Annex · Harbor Learning Collective",
        ]);
        await page.getByRole("button", { name: "Close Invite staff" }).click();

        // A second organization is corrected, closed once its sites are archived, then reopened; Harbor is unaffected.
        await page.goto(origin + "/#/organizations");
        await page.getByRole("button", { name: "Create organization", exact: true }).click();
        await createOrganization.getByLabel("Organization name").fill("Tidewater Learning Studio");
        await createOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-2");
        await page.getByRole("button", { name: "Edit organization", exact: true }).click();
        const editOrganization = page.getByRole("dialog", { name: "Edit organization" });
        await editOrganization.getByLabel("Organization name").fill("harbor learning collective");
        await editOrganization.getByRole("button", { name: "Save organization", exact: true }).click();
        await editOrganization.getByText("An organization with this name already exists.", { exact: true }).waitFor();
        await editOrganization.getByLabel("Organization name").fill("Tidewater Learning Cooperative");
        await editOrganization.getByLabel("Organization type").selectOption("School or academy");
        await editOrganization.getByRole("button", { name: "Save organization", exact: true }).click();
        await page.getByRole("heading", { name: "Tidewater Learning Cooperative", level: 1 }).waitFor();
        await page.goto(origin + "/#/organizations/org-2?tab=sites");
        await page.getByRole("button", { name: "Add site", exact: true }).click();
        await page.getByRole("dialog", { name: "Add site" }).getByLabel("Site name").fill("Tidewater Studio");
        await page
          .getByRole("dialog", { name: "Add site" })
          .getByRole("button", { name: "Add site", exact: true })
          .click();
        await page.waitForURL("**/#/organizations/org-2/sites/site-3");
        await page.goto(origin + "/#/organizations/org-2");
        assert.equal(await page.getByRole("button", { name: "Archive organization", exact: true }).isDisabled(), true);
        await page.getByText("Archive each active site before archiving the organization.", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/org-2/sites/site-3");
        await page.getByRole("button", { name: "Archive site", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Archive site" })
          .getByRole("button", { name: "Archive site", exact: true })
          .click();
        await page.goto(origin + "/#/organizations/org-2");
        await page.getByRole("button", { name: "Archive organization", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Archive organization" })
          .getByRole("button", { name: "Archive organization", exact: true })
          .click();
        await page.reload();
        await page.getByRole("button", { name: "Reopen organization", exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Edit organization" }).count(), 0);
        await page.goto(origin + "/#/organizations/org-2/sites/site-3");
        assert.equal(await page.getByRole("button", { name: "Reopen site", exact: true }).isDisabled(), true);
        await page.goto(origin + "/#/organizations/org-2?tab=sites");
        await page.getByRole("table", { name: "Sites" }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Add site", exact: true }).count(), 0);
        await page.goto(origin + "/#/organizations");
        await page.getByRole("row", { name: /Tidewater Learning Cooperative.*Archived/ }).waitFor();
        await page.getByRole("row", { name: /Harbor Learning Collective.*Active/ }).waitFor();
        await page.goto(origin + "/#/organizations/org-2");
        await page.getByRole("button", { name: "Reopen organization", exact: true }).click();
        await page.reload();
        await page.getByRole("button", { name: "Edit organization", exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/org-2/sites/site-3");
        await page.getByRole("button", { name: "Reopen site", exact: true }).waitFor();

        // Curriculum, Program and Class at the new site, led by the organization's own instructor.
        // Harbor owns its curriculum: it is authored in Harbor's own library.
        await page.goto(origin + "/#/organizations/org-1");
        await page.getByRole("link", { name: "Curriculum library", exact: true }).click();
        await page.waitForURL("**/#/organizations/org-1/curriculum");
        await page.getByText("No records yet", { exact: true }).waitFor();
        assert.equal(await page.getByText("AI & Digital Skills").count(), 0, "the community course is not Harbor's");
        await page.getByRole("button", { name: "Create course", exact: true }).click();
        const harborCourse = page.getByRole("dialog", { name: "Create course" });
        await harborCourse.getByLabel(/Course code/).fill("HBR-101");
        await harborCourse.getByLabel(/Subject/).fill("Community education");
        await harborCourse.getByLabel(/Course title/).fill("Harbor Financial Basics");
        await harborCourse.getByRole("button", { name: "Create course", exact: true }).click();
        await page.getByRole("heading", { name: "Harbor Financial Basics", exact: true }).waitFor();
        await page
          .getByRole("textbox", { name: "Learning content" })
          .fill("Build a welcoming community learning plan.");
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await page.goto(origin + "/#/curriculum");
        await page.getByRole("table", { name: "Curriculum library" }).waitFor();
        assert.equal(await page.getByText("Harbor Financial Basics").count(), 0, "community library lists its own");
        await page.goto(origin + "/#/programs");
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByLabel("Program name").fill("Harbor money matters");
        await page.getByLabel("Organization", { exact: true }).selectOption({ label: "Harbor Learning Collective" });
        await page.getByLabel("Purpose and learning outcomes").fill("Plan and track a household budget.");
        await page.getByLabel("Intended audience").fill("Harbor adult learners");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Learning experience").selectOption("workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.waitForURL(/#\/programs\?program=program-1(?:&class=program-1)?$/);
        await page.getByText("Planning · not configured", { exact: true }).waitFor();
        const programUrl = page.url();
        const programId = /program=(program-\d+)/.exec(programUrl)?.[1];
        assert.ok(programId, programUrl);
        await page.getByText("Harbor Learning Collective", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Set up program and class", exact: true }).click();
        assert.deepEqual(
          await page
            .getByRole("combobox", { name: "Curriculum source", exact: true })
            .locator("option")
            .allTextContents(),
          ["Harbor Financial Basics"],
          "a Harbor Program uses Harbor's curriculum",
        );
        await page
          .getByRole("combobox", { name: "Curriculum source", exact: true })
          .selectOption({ label: "Harbor Financial Basics" });
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("12");
        const hostSite = page.getByRole("combobox", { name: "Class site", exact: true });
        assert.deepEqual(await hostSite.locator("option").allTextContents(), [
          "Harbor Main Campus · Harbor Learning Collective",
          "Harbor Waterfront Annex · Harbor Learning Collective",
        ]);
        await hostSite.selectOption({ label: "Harbor Main Campus · Harbor Learning Collective" });
        const lead = page.getByRole("combobox", { name: /Lead instructor/ });
        assert.deepEqual(await lead.locator("option").allTextContents(), ["Priya Natarajan"]);
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();

        // A second cohort is a distinct Class at another site with its own instructor and state.
        await page.getByRole("button", { name: "Add cohort", exact: true }).click();
        await page.waitForURL("**/#/catalog/setup?program=program-1&class=class-1");
        await page.getByRole("textbox", { name: "Class name" }).fill("Harbor weekend workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("combobox", { name: "Class site" }).selectOption("site-2");
        assert.equal(await page.getByRole("combobox", { name: "Lead instructor" }).inputValue(), "staff-2");
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("12");
        await page.getByLabel("First session date").fill("2026-12-20");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("program-1");
        await page.getByRole("button", { name: "Close registration", exact: true }).click();
        await page.getByText("Published · registration closed", { exact: true }).waitFor();
        await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("class-1");
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Harbor weekend workshop", { exact: true }).first().waitFor();
        await verifySurface("blank-slate-two-cohorts-desktop");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("blank-slate-two-cohorts-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });

        const switchWorkspace = async (name) => {
          await page.getByRole("button", { name: /^Switch workspace:/ }).click();
          await page
            .getByRole("dialog", { name: "Switch workspace", exact: true })
            .getByRole("button", { name })
            .click();
        };
        await switchWorkspace(/Danielle Mitchell/);
        await page.goto(origin + "/#/community/classes/class-1");
        await page.getByRole("heading", { name: "Harbor weekend workshop", exact: true, level: 1 }).waitFor();
        await page.getByText("By Harbor Learning Collective", { exact: true }).waitFor();
        await page.getByText("Harbor Waterfront Annex", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Continue to registration", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Make learning personal" })
          .getByRole("button", { name: "Skip and register", exact: true })
          .click();
        await page.waitForURL("**/#/personal-learning/classes/class-1");
        await page.reload();
        await page.getByRole("heading", { name: "Harbor weekend workshop", exact: true, level: 1 }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.goto(origin + "/#/programs?program=program-1&class=class-1");
        await page.getByText("1 / 12", { exact: true }).first().waitFor();
        await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("program-1");
        await page.getByText("0 / 12", { exact: true }).first().waitFor();

        await page.goto(origin + "/#/organizations");
        await page.getByRole("link", { name: "Harbor Learning Collective", exact: true }).waitFor();
        await page.getByRole("link", { name: "Community Learning Network", exact: true }).waitFor();

        // Establish a second institution entirely through the same UI and prove its records stay independent.
        await page.getByRole("button", { name: "Create organization", exact: true }).click();
        const cedarOrganization = page.getByRole("dialog", { name: "Create organization" });
        await cedarOrganization.getByLabel("Organization name").fill("Cedar Community Workshop");
        await cedarOrganization.getByLabel("Organization type").selectOption("Community education network");
        await cedarOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await page.waitForURL(/#\/organizations\/org-\d+$/);
        const cedarOrganizationId = /\/organizations\/(org-\d+)$/.exec(page.url())?.[1];
        assert.ok(cedarOrganizationId, page.url());
        await page.getByRole("heading", { name: "Cedar Community Workshop", level: 1 }).waitFor();
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId + "?tab=sites");
        await page.getByRole("button", { name: "Add site", exact: true }).click();
        const cedarSite = page.getByRole("dialog", { name: "Add site" });
        await cedarSite.getByLabel("Site name").fill("Cedar Neighborhood Center");
        await cedarSite.getByLabel("Time zone").selectOption("America/Denver");
        await cedarSite.getByRole("button", { name: "Add site", exact: true }).click();
        await page.waitForURL(/#\/organizations\/org-\d+\/sites\/site-\d+$/);
        const cedarSiteId = /\/sites\/(site-\d+)$/.exec(page.url())?.[1];
        assert.ok(cedarSiteId, page.url());
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Amina Okafor");
        await invite.getByRole("textbox", { name: "Email address" }).fill("amina@cedar.example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Instructor");
        assert.deepEqual(await invite.getByLabel("Site").locator("option").allTextContents(), [
          "Cedar Neighborhood Center · Cedar Community Workshop",
        ]);
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId + "/people");
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await page.getByRole("button", { name: "Actions for Amina Okafor", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await page.getByRole("row", { name: /Amina Okafor.*Instructor.*Cedar Neighborhood Center.*Active/ }).waitFor();
        assert.equal(await page.getByText("Priya Natarajan").count(), 0);
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId);
        await page.getByRole("link", { name: "Curriculum library", exact: true }).click();
        await page.getByRole("button", { name: "Create course", exact: true }).click();
        const cedarCourse = page.getByRole("dialog", { name: "Create course" });
        await cedarCourse.getByLabel(/Course code/).fill("CDR-101");
        await cedarCourse.getByLabel(/Subject/).fill("Practical community arts");
        await cedarCourse.getByLabel(/Course title/).fill("Cedar learning design");
        await cedarCourse.getByRole("button", { name: "Create course", exact: true }).click();
        await page.getByRole("textbox", { name: "Learning content" }).fill("Practice a shared community arts project.");
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId);
        await page
          .getByRole("group", { name: "Record actions" })
          .getByRole("link", { name: "Programs", exact: true })
          .click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByLabel("Organization", { exact: true }).selectOption(cedarOrganizationId);
        await page.getByLabel("Program name").fill("Cedar practical arts");
        await page.getByLabel("Purpose and learning outcomes").fill("Make useful objects with neighbors.");
        await page.getByLabel("Intended audience").fill("Adult community learners");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Learning experience").selectOption("workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.waitForURL(/#\/programs\?program=program-\d+$/);
        const cedarProgramId = /[?&]program=(program-\d+)/.exec(page.url())?.[1];
        assert.ok(cedarProgramId, page.url());
        await page.getByRole("button", { name: "Set up program and class", exact: true }).click();
        assert.equal(await page.getByRole("combobox", { name: "Curriculum source" }).inputValue(), "course-2");
        assert.equal(await page.getByRole("combobox", { name: "Curriculum source" }).locator("option").count(), 1);
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        assert.equal(await page.getByRole("combobox", { name: "Class site" }).inputValue(), cedarSiteId);
        assert.equal(await page.getByRole("combobox", { name: "Lead instructor" }).inputValue(), "staff-3");
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("3");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("0 / 3", { exact: true }).first().waitFor();
        await switchWorkspace(/Danielle Mitchell/);
        await page.goto(origin + "/#/community/classes/program-2");
        await page.getByRole("heading", { name: "Cedar practical arts", exact: true, level: 1 }).waitFor();
        await page.getByText("By Cedar Community Workshop", { exact: true }).waitFor();
        const cedarRegistration = page.getByRole("button", {
          name: /^(Continue to registration|Confirm free registration)$/,
        });
        const cedarRegistrationLabel = await cedarRegistration.textContent();
        await cedarRegistration.click();
        if (cedarRegistrationLabel === "Continue to registration") {
          await page
            .getByRole("dialog", { name: "Make learning personal" })
            .getByRole("button", { name: "Skip and register", exact: true })
            .click();
        }
        await page.waitForURL("**/#/personal-learning/classes/program-2");
        await page.reload();
        await page.getByRole("heading", { name: "Cedar practical arts", exact: true, level: 1 }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.goto(origin + "/#/programs?program=program-2");
        await page.getByText("1 / 3", { exact: true }).first().waitFor();
        await page.getByRole("combobox", { name: "Program", exact: true }).selectOption("program-1");
        await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("class-1");
        await page.getByText("1 / 12", { exact: true }).first().waitFor();
        await page.getByRole("combobox", { name: "Class", exact: true }).selectOption("program-1");
        await page.getByText("0 / 12", { exact: true }).first().waitFor();

        // Organization staff create assisted and digital learners through the shared People workflow.
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId + "/people");
        for (const learner of [
          { name: "Rosa Delgado", email: "" },
          { name: "Sam Rivera", email: "sam@example.org" },
        ]) {
          await page.getByRole("button", { name: "Add learner", exact: true }).click();
          const learnerDialog = page.getByRole("dialog", { name: "Add learner", exact: true });
          await learnerDialog.getByRole("textbox", { name: "Full name" }).fill(learner.name);
          if (learner.email) {
            await learnerDialog.getByRole("textbox", { name: "Email address" }).fill(learner.email);
          }
          await learnerDialog.getByRole("button", { name: "Add learner", exact: true }).click();
          await page.getByRole("row", { name: new RegExp(learner.name + ".*Learner") }).waitFor();
        }
        assert.equal(await page.getByText("Priya Natarajan").count(), 0);
        await page.reload();
        await page.getByRole("row", { name: /Rosa Delgado.*Learner/ }).waitFor();
        await page.getByRole("row", { name: /Sam Rivera.*Learner/ }).waitFor();
        assert.equal(await page.getByText("Riley Harbor", { exact: true }).count(), 0);

        // People and assisted registration are isolated in both directions, including after reload.
        await page.goto(origin + "/#/organizations/org-1/people");
        await page.getByRole("row", { name: /Riley Harbor.*Learner/ }).waitFor();
        assert.equal(await page.getByText("Rosa Delgado", { exact: true }).count(), 0);
        assert.equal(await page.getByText("Sam Rivera", { exact: true }).count(), 0);
        await page.reload();
        await page.getByRole("row", { name: /Riley Harbor.*Learner/ }).waitFor();
        await verifySurface("blank-slate-organization-isolation-desktop");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("blank-slate-organization-isolation-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/programs?program=program-1&class=class-1");
        await page.getByRole("button", { name: "Register a learner", exact: true }).click();
        const harborRegistration = page.getByRole("dialog", { name: "Register a learner", exact: true });
        assert.deepEqual(
          await harborRegistration.getByLabel("Learner", { exact: true }).locator("option").allTextContents(),
          ["Riley Harbor · No email", "New learner"],
        );
        await page.getByRole("button", { name: "Close Register a learner" }).click();

        await page.goto(origin + "/#/organizations/" + cedarOrganizationId + "/people");
        await page.getByRole("row", { name: /Rosa Delgado.*Learner/ }).waitFor();
        await page.getByRole("row", { name: /Sam Rivera.*Learner/ }).waitFor();
        assert.equal(await page.getByText("Riley Harbor", { exact: true }).count(), 0);
        await verifySurface("blank-slate-learners-desktop");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("blank-slate-learners-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });

        // Community participation is explicitly bound to each created learner, never inferred from the adult
        // persona or contact details. Exercise two learners through the real UI and verify every personal readback.
        const communityFact = (label) =>
          page
            .getByRole("main")
            .locator("dl > div")
            .filter({ has: page.getByText(label, { exact: true }) })
            .locator("dd");
        const expectCommunityFact = async (label, value) => {
          const fact = communityFact(label);
          await fact.getByText(value, { exact: true }).waitFor();
          assert.equal((await fact.textContent())?.trim(), value);
        };
        const selectSubmittedService = async () => {
          const select = page.getByRole("main").getByLabel("Service evidence record", { exact: true });
          const value = await select.locator("option").filter({ hasText: " · Submitted" }).last().getAttribute("value");
          assert.ok(value, "the learner's submitted service record is available");
          await select.selectOption(value);
        };
        const openCommunity = async (view, title) => {
          await page.goto(origin + "/#/operations/community-education/" + view);
          await page.getByRole("heading", { name: title, exact: true, level: 1 }).waitFor();
        };
        const createCommunityRecords = async ({ name, occurrenceId, before, after, hours, reach, capture }) => {
          await switchWorkspace(new RegExp(name));
          await openCommunity("schedule", "Flexible learning & recovery");
          const main = page.getByRole("main");
          await main.getByText("Set up your community participant profile", { exact: true }).waitFor();
          assert.equal(await main.getByText("Danielle Mitchell", { exact: true }).count(), 0);
          assert.equal(await main.getByText("Rosa Delgado", { exact: true }).count(), name === "Rosa Delgado" ? 1 : 0);
          if (capture) {
            await verifySurface("blank-slate-community-learner-setup-desktop");
            await page.setViewportSize({ width: 390, height: 844 });
            await verifySurface("blank-slate-community-learner-setup-mobile");
            await page.setViewportSize({ width: 1440, height: 900 });
          }
          await main.getByRole("button", { name: "Create my participant profile", exact: true }).click();
          await expectCommunityFact("Your fictional identity", name);
          await main.getByLabel("Occurrence", { exact: true }).selectOption(occurrenceId);
          await main.getByRole("button", { name: "Confirm selected occurrence", exact: true }).click();
          await main.getByRole("button", { name: "Check in selected occurrence", exact: true }).click();
          await expectCommunityFact("Lab participation count", "1");

          await openCommunity("outcomes", "Nonacademic outcomes & next steps");
          await expectCommunityFact("Your fictional identity", name);
          await main.getByLabel("Offering", { exact: true }).selectOption("ai-lab");
          await main.getByLabel(/Optional confidence/).selectOption(String(before));
          await main.getByRole("button", { name: "Save optional baseline response", exact: true }).click();
          await main.getByLabel(/Optional confidence/).selectOption(String(after));
          await main.getByRole("button", { name: "Save optional post response", exact: true }).click();
          await expectMetric(main, "Baseline responses", "1");
          await expectMetric(main, "Matched pairs", "1");
          await expectMetric(main, "Attendance", "1");
          assert.match(
            (await communityFact("Matched calculation").textContent()) ?? "",
            new RegExp(before + "→" + after),
          );
          if (capture) {
            await verifySurface("blank-slate-community-learner-outcomes-desktop");
            await page.setViewportSize({ width: 390, height: 844 });
            await verifySurface("blank-slate-community-learner-outcomes-mobile");
            await page.setViewportSize({ width: 1440, height: 900 });
          }

          await openCommunity("contribution", "Contribution & knowledge multiplication");
          await expectCommunityFact("Your fictional identity", name);
          await main.getByRole("button", { name: "Express volunteer interest", exact: true }).click();
          await expectCommunityFact("Status", "Pending");
          await main.getByLabel("Hours", { exact: true }).fill(String(hours));
          await main.getByLabel("Reported residents", { exact: true }).fill(String(reach));
          await main.getByRole("button", { name: "Submit service evidence", exact: true }).click();
          await selectSubmittedService();
          await expectCommunityFact("Self-reported", hours + " hours · " + reach + " residents");
          await page.reload();
          await expectCommunityFact("Your fictional identity", name);
          await expectCommunityFact("Status", "Pending");
          await selectSubmittedService();
          await expectCommunityFact("Self-reported", hours + " hours · " + reach + " residents");
          if (capture) {
            await verifySurface("blank-slate-community-learner-records-desktop");
            await page.setViewportSize({ width: 390, height: 844 });
            await verifySurface("blank-slate-community-learner-records-mobile");
            await page.setViewportSize({ width: 1440, height: 900 });
          }
        };
        await createCommunityRecords({
          name: "Rosa Delgado",
          occurrenceId: "ai-lab-01",
          before: 2,
          after: 4,
          hours: 1.5,
          reach: 3,
          capture: true,
        });
        await createCommunityRecords({
          name: "Sam Rivera",
          occurrenceId: "ai-lab-02",
          before: 3,
          after: 5,
          hours: 2.5,
          reach: 7,
          capture: false,
        });
        assert.doesNotMatch((await communityFact("Self-reported").textContent()) ?? "", /1\.5 hours/);
        await openCommunity("outcomes", "Nonacademic outcomes & next steps");
        await page.getByRole("main").getByLabel("Offering", { exact: true }).selectOption("ai-lab");
        assert.doesNotMatch((await communityFact("Matched calculation").textContent()) ?? "", /2→4/);

        await switchWorkspace(/Rosa Delgado/);
        await openCommunity("schedule", "Flexible learning & recovery");
        await expectCommunityFact("Your fictional identity", "Rosa Delgado");
        await expectCommunityFact("Lab participation count", "1");
        await openCommunity("outcomes", "Nonacademic outcomes & next steps");
        await page.getByRole("main").getByLabel("Offering", { exact: true }).selectOption("ai-lab");
        assert.match((await communityFact("Matched calculation").textContent()) ?? "", /2→4/);
        assert.doesNotMatch((await communityFact("Matched calculation").textContent()) ?? "", /3→5/);
        await openCommunity("contribution", "Contribution & knowledge multiplication");
        await selectSubmittedService();
        await expectCommunityFact("Self-reported", "1.5 hours · 3 residents");
        await switchWorkspace(/Site leader/);

        // Cedar's picker excludes Harbor after reload. Even a DOM-injected cross-organization option
        // cannot bypass the actual UI command's organization validation.
        await page.goto(origin + "/#/programs?program=program-2");
        await page.reload();
        await page.getByRole("button", { name: "Register a learner", exact: true }).click();
        const cedarIsolation = page.getByRole("dialog", { name: "Register a learner", exact: true });
        assert.deepEqual(
          await cedarIsolation.getByLabel("Learner", { exact: true }).locator("option").allTextContents(),
          ["Rosa Delgado · No email", "Sam Rivera · sam@example.org", "New learner"],
        );
        assert.equal(
          await cedarIsolation.getByLabel("Learner", { exact: true }).locator('option[value="learner-1"]').count(),
          0,
        );
        await cedarIsolation.getByLabel("Learner", { exact: true }).evaluate((select) => {
          const option = document.createElement("option");
          option.value = "learner-1";
          option.textContent = "Cross-organization bypass attempt";
          select.append(option);
        });
        await cedarIsolation.getByLabel("Learner", { exact: true }).selectOption("learner-1");
        await cedarIsolation.getByRole("button", { name: "Register learner", exact: true }).click();
        await cedarIsolation.getByText("This learner belongs to a different organization.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Close Register a learner" }).click();
        await page.getByText("1 / 3", { exact: true }).first().waitFor();

        // The same registration operation fills Cedar without changing Harbor's capacity or roster.
        for (const learnerName of ["Rosa Delgado", "Sam Rivera"]) {
          await page.getByRole("button", { name: "Register a learner", exact: true }).click();
          const registrationDialog = page.getByRole("dialog", { name: "Register a learner", exact: true });
          await registrationDialog.getByRole("combobox", { name: "Learner" }).selectOption({
            label: learnerName + (learnerName === "Rosa Delgado" ? " · No email" : " · sam@example.org"),
          });
          await registrationDialog.getByRole("button", { name: "Register learner", exact: true }).click();
        }
        await page.getByText("3 / 3", { exact: true }).first().waitFor();
        await page.getByText("Published · Class full", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("3 / 3", { exact: true }).first().waitFor();
        assert.equal(
          await page.getByRole("button", { name: "Register a learner", exact: true }).isDisabled(),
          false,
          "staff can still add a person to the full Class waitlist",
        );

        // A fourth person cannot register, while the selected instructor retains operational access.
        await switchWorkspace(/Evelyn Brooks/);
        await page.goto(origin + "/#/community/classes/program-2");
        await page.getByText("This Class is full.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Join waitlist", exact: true }).waitFor();
        assert.equal(
          await page.getByRole("button", { name: /Confirm free registration|Continue to registration/ }).count(),
          0,
        );
        await switchWorkspace(/Amina Okafor/);
        await page.waitForURL("**/#/teaching/staff/staff-3");
        await page.getByRole("link", { name: /Cedar practical arts/ }).click();
        await page.waitForURL("**/#/teaching/program-classes/program-2");
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        await page.getByRole("button", { name: "Set up assessment", exact: true }).click();
        const cedarAssessment = page.getByRole("dialog", { name: "Set up assessment" });
        await cedarAssessment.getByLabel("Assessment title").fill("Practical arts check");
        await cedarAssessment.getByLabel("Maximum points").fill("10");
        await cedarAssessment.getByLabel("Passing score").fill("7");
        await cedarAssessment.getByRole("button", { name: "Save assessment", exact: true }).click();
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        await page
          .getByRole("group", { name: /^Rosa Delgado/ })
          .getByRole("radio", { name: "Present" })
          .check();
        await page
          .getByRole("group", { name: /^Sam Rivera/ })
          .getByRole("radio", { name: "Absent" })
          .check();
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        const rosaCedarScore = page.getByLabel("Rosa Delgado — Practical arts check");
        await rosaCedarScore.fill("8");
        await rosaCedarScore.blur();
        const samCedarScore = page.getByLabel("Sam Rivera — Practical arts check");
        await samCedarScore.fill("4");
        await samCedarScore.blur();
        await page.reload();
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        assert.equal(await rosaCedarScore.inputValue(), "8");
        assert.equal(await samCedarScore.inputValue(), "4");
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        const cedarRoster = page.getByRole("table", { name: "Roster" });
        assert.equal(await cedarRoster.getByRole("button", { name: "Actions for Sam Rivera", exact: true }).count(), 0);
        await cedarRoster.getByRole("button", { name: "Actions for Rosa Delgado", exact: true }).click();
        await page.getByRole("menuitem", { name: "Confirm completion", exact: true }).click();
        await cedarRoster.getByRole("row", { name: /Rosa Delgado.*Completed/ }).waitFor();
        await cedarRoster.getByRole("row", { name: /Sam Rivera.*Enrolled/ }).waitFor();
        await page.reload();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await cedarRoster.getByRole("row", { name: /Rosa Delgado.*Completed/ }).waitFor();
        await cedarRoster.getByRole("link", { name: "Rosa Delgado", exact: true }).click();
        await page.getByRole("heading", { name: "Rosa Delgado", level: 1 }).waitFor();
        await page.getByText("Cedar practical arts · Certificate of completion", { exact: false }).waitFor();
        await page.reload();
        await page.getByText("Cedar practical arts · Certificate of completion", { exact: false }).waitFor();

        // Site reporting is calculated from the new operational records, not fixture metrics.
        await switchWorkspace(/Site leader/);
        await page.goto(origin + "/#/organizations/" + cedarOrganizationId + "/sites/" + cedarSiteId);
        for (const [label, value] of [
          ["Published Classes", "1"],
          ["Enrolled learners", "3"],
          ["Session attendance", "1 of 2 recorded attended"],
          ["Completions", "1"],
        ]) {
          await page.getByRole("main").getByText(label, { exact: true }).waitFor();
          await page.getByRole("main").getByText(value, { exact: true }).first().waitFor();
        }
        await page.goto(origin + "/#/programs?program=program-1");

        // Reopen the first Harbor Class and use it for instruction, outcomes and reporting.
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/org-1/sites/site-1?tab=programs");
        await page
          .getByRole("table", { name: "Programs" })
          .getByRole("row", { name: /Harbor money matters.*0 \/ 12.*Registration open/ })
          .waitFor();
        assert.equal(await page.getByRole("button", { name: "Archive site", exact: true }).isDisabled(), true);
        await page.goto(origin + "/#/organizations/community/sites/center?tab=programs");
        assert.equal(await page.getByText("Harbor money matters").count(), 0, "community site lists only its Classes");

        // An independent learner discovers the Class under Harbor and registers.
        await page.getByRole("button", { name: /^Switch workspace:/ }).click();
        await page
          .getByRole("dialog", { name: "Switch workspace", exact: true })
          .getByRole("button", { name: /Danielle Mitchell/ })
          .click();
        await page.waitForURL("**/#/adult");
        await page.goto(origin + "/#/community/classes/" + programId);
        await page.getByRole("heading", { name: "Harbor money matters", exact: true, level: 1 }).waitFor();
        await page.getByText("Harbor Learning Collective", { exact: false }).first().waitFor();
        await page.getByText("Harbor Main Campus", { exact: false }).first().waitFor();
        await page.getByRole("button", { name: "Confirm free registration", exact: true }).click();
        await page.waitForURL("**/#/personal-learning/classes/" + programId);
        await page.getByRole("heading", { name: "Harbor money matters", exact: true, level: 1 }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Harbor money matters", exact: true, level: 1 }).waitFor();
        const switchTo = switchWorkspace;
        await switchTo(/Evelyn Brooks/);
        await page.goto(origin + "/#/community/classes/" + programId);
        await page.getByRole("button", { name: "Continue to registration", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Make learning personal", exact: true })
          .getByRole("button", { name: "Skip and register", exact: true })
          .click();
        await page.waitForURL("**/#/personal-learning/classes/" + programId);

        // The organization's instructor teaches her own Class: roster, attendance and completion.
        await switchTo(/Priya Natarajan/);
        await page.waitForURL("**/#/teaching/staff/staff-1");
        await page.getByRole("heading", { name: "Teaching · Priya Natarajan", level: 1 }).waitFor();
        const assertPattern = async (key) =>
          assert.equal(
            await page.locator("[data-width]").first().getAttribute("data-width"),
            pageWidthFor(...routePatterns[key]),
            key,
          );
        await assertPattern("staffTeaching");
        await page.getByText(/Harbor Main Campus · 2 learners/).waitFor();
        await page.getByRole("link", { name: /Harbor money matters/ }).click();
        await page.waitForURL("**/#/teaching/program-classes/" + programId);
        await page.getByRole("heading", { name: "Harbor money matters", level: 1 }).waitFor();
        await assertPattern("programClassTeaching");
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        await page
          .getByRole("group", { name: /^Danielle Mitchell/ })
          .getByRole("radio", { name: "Present" })
          .check();
        await page
          .getByRole("group", { name: /^Evelyn Brooks/ })
          .getByRole("radio", { name: "Absent" })
          .check();
        await page.reload();
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        assert.equal(
          await page
            .getByRole("group", { name: /^Danielle Mitchell/ })
            .getByRole("radio", { name: "Present" })
            .isChecked(),
          true,
        );
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        const roster = page.getByRole("table", { name: "Roster" });
        // The absent learner has no completion action.
        assert.equal(await roster.getByRole("button", { name: "Actions for Evelyn Brooks", exact: true }).count(), 0);
        await roster.getByRole("button", { name: "Actions for Danielle Mitchell", exact: true }).click();
        await page.getByRole("menuitem", { name: "Confirm completion" }).click();
        await roster.getByRole("row", { name: /Danielle Mitchell.*Completed/ }).waitFor();
        await roster.getByRole("row", { name: /Evelyn Brooks.*Enrolled/ }).waitFor();
        await page.reload();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await roster.getByRole("row", { name: /Danielle Mitchell.*Completed/ }).waitFor();

        // The seeded community instructor cannot teach another organization's Class.
        await switchTo(/Classroom instructor/);
        await page.goto(origin + "/#/teaching/program-classes/" + programId);
        await page
          .getByText("Only the Class's lead instructor, with active access at its site, can teach a published Class.")
          .waitFor();

        // Each learner sees their own outcome; only the completed learner receives the credential.
        const certificate = "Harbor money matters · Certificate of completion";
        await switchTo(/Danielle Mitchell/);
        await page.goto(origin + "/#/personal-learning/classes/" + programId);
        await page.getByText("1 of 1 session attended", { exact: true }).waitFor();
        await page.getByText("Confirmed by your instructor", { exact: true }).waitFor();
        await page.getByText("Priya Natarajan", { exact: true }).first().waitFor();
        await page.goto(origin + "/#/learning/credentials");
        await page.getByText(certificate, { exact: true }).first().waitFor();
        await page.getByText("Harbor Learning Collective", { exact: false }).first().waitFor();
        await switchTo(/Evelyn Brooks/);
        await page.goto(origin + "/#/personal-learning/classes/" + programId);
        await page.getByText("0 of 1 session attended", { exact: true }).waitFor();
        await page.getByText("In progress", { exact: true }).first().waitFor();
        await page.goto(origin + "/#/learning/credentials");
        await page.getByRole("heading", { level: 1 }).first().waitFor();
        assert.equal(await page.getByText(certificate, { exact: true }).count(), 0);

        // Site and organization records report the same evidence.
        await switchTo(/Site leader/);
        for (const path of ["/organizations/org-1/sites/site-1", "/organizations/org-1"]) {
          await page.goto(origin + "/#" + path);
          const facts = page.getByRole("main");
          for (const [label, value] of [
            ["Published Classes", "1"],
            ["Enrolled learners", "2"],
            ["Session attendance", "1 of 2 recorded attended"],
            ["Completions", "1"],
          ]) {
            await facts.getByText(label, { exact: true }).waitFor();
            await facts.getByText(value, { exact: true }).first().waitFor();
          }
        }
        await page.goto(origin + "/#/organizations/org-1/sites/site-2");
        await page.getByText("Session attendance", { exact: true }).waitFor();
        await page.getByText("Not recorded", { exact: true }).waitFor();

        // A second cohort of the same curriculum, created through the same UI, keeps independent records.
        await page.goto(origin + "/#/programs");
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByLabel("Program name").fill("Harbor money matters · Spring");
        await page.getByLabel("Organization", { exact: true }).selectOption({ label: "Harbor Learning Collective" });
        await page.getByLabel("Purpose and learning outcomes").fill("Plan and track a household budget.");
        await page.getByLabel("Intended audience").fill("Harbor adult learners");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Learning experience").selectOption("workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByText("Planning · not configured", { exact: true }).waitFor();
        const springId = /program=(program-\d+)/.exec(page.url())?.[1];
        assert.ok(springId && springId !== programId, page.url());
        await page.getByRole("button", { name: "Set up program and class", exact: true }).click();
        await page
          .getByRole("combobox", { name: "Curriculum source", exact: true })
          .selectOption({ label: "Harbor Financial Basics" });
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("10");
        await hostSite.selectOption("site-1");
        await page.getByLabel("First session date").fill("2027-03-06");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await switchTo(/Danielle Mitchell/);
        await page.goto(origin + "/#/community/classes/" + springId);
        // The site's own time zone and the assigned instructor appear on the public Class.
        await page.getByText("6:00 PM – 7:30 PM Central", { exact: true }).waitFor();
        await page.getByText("Priya Natarajan · Lead instructor", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Confirm free registration", exact: true }).click();
        await page.waitForURL("**/#/personal-learning/classes/" + springId);
        await page.getByText("Not recorded yet", { exact: true }).waitFor();

        // The completed Fall cohort's schedule is locked; the Spring cohort gains sessions.
        await switchTo(/Priya Natarajan/);
        await page.goto(origin + "/#/teaching/program-classes/" + programId);
        await page.getByRole("tab", { name: "Schedule", exact: true }).click();
        await page.getByText("Reopen confirmed completions before changing the schedule.", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Add session", exact: true }).isDisabled(), true);
        await page.goto(origin + "/#/teaching/staff/staff-1");
        await page.getByRole("link", { name: /Harbor money matters · Spring/ }).click();
        await page.getByRole("tab", { name: "Schedule", exact: true }).click();
        const addSession = async (date, start, end) => {
          await page.getByRole("button", { name: "Add session", exact: true }).click();
          const dialog = page.getByRole("dialog", { name: "Add session" });
          await dialog.getByLabel("Session date").fill(date);
          await dialog.getByLabel("Start").fill(start);
          await dialog.getByLabel("End").fill(end);
          await dialog.getByRole("button", { name: "Add session", exact: true }).click();
          return dialog;
        };
        const invalid = await addSession("2027-03-13", "19:00", "18:00");
        await invalid
          .getByText("Enter a date and an end time after the start time that is not already scheduled.", {
            exact: true,
          })
          .first()
          .waitFor();
        await invalid.getByLabel("End").fill("20:00");
        await invalid.getByRole("button", { name: "Add session", exact: true }).click();
        await addSession("2027-03-20", "19:00", "20:00");
        const schedule = page.getByRole("table", { name: "Schedule" });
        await schedule.getByRole("row", { name: /2027-03-13 · 19:00–20:00.*Scheduled/ }).waitFor();
        await schedule.getByRole("button", { name: /^Actions for 2027-03-20/ }).click();
        await page.getByRole("menuitem", { name: "Cancel session", exact: true }).click();
        await schedule.getByRole("row", { name: /2027-03-20 · 19:00–20:00.*Cancelled/ }).waitFor();
        await page.reload();
        await page.getByRole("tab", { name: "Schedule", exact: true }).click();
        await schedule.getByRole("row", { name: /2027-03-20.*Cancelled/ }).waitFor();
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        const springGroups = page.getByRole("group", { name: /^Danielle Mitchell/ });
        assert.equal(await springGroups.count(), 2, "attendance covers the two remaining sessions");
        await springGroups.nth(0).getByRole("radio", { name: "Present" }).check();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        assert.equal(
          await page
            .getByRole("table", { name: "Roster" })
            .getByRole("button", { name: /^Actions for Danielle/ })
            .count(),
          0,
          "one of two sessions is not enough to complete",
        );
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        await springGroups.nth(1).getByRole("radio", { name: "Late" }).check();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await page
          .getByRole("table", { name: "Roster" })
          .getByRole("button", { name: /^Actions for Danielle/ })
          .click();
        await page.getByRole("menuitem", { name: "Confirm completion" }).click();

        // Two independent completions and certificates; the Fall cohort is unchanged.
        await switchTo(/Danielle Mitchell/);
        await page.goto(origin + "/#/personal-learning/classes/" + springId);
        await page.getByText("2 of 2 sessions attended", { exact: true }).waitFor();
        await page.goto(origin + "/#/personal-learning/classes/" + programId);
        await page.getByText("1 of 1 session attended", { exact: true }).waitFor();
        await page.goto(origin + "/#/learning/credentials");
        await page.getByText(certificate, { exact: true }).first().waitFor();
        await page
          .getByText("Harbor money matters · Spring · Certificate of completion", { exact: true })
          .first()
          .waitFor();
        await switchTo(/Site leader/);
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        for (const [label, value] of [
          ["Published Classes", "2"],
          ["Enrolled learners", "3"],
          ["Session attendance", "3 of 4 recorded attended"],
          ["Completions", "2"],
        ]) {
          await page.getByRole("main").getByText(label, { exact: true }).waitFor();
          await page.getByRole("main").getByText(value, { exact: true }).first().waitFor();
        }

        // Capacity: a one-seat cohort fills, the next learner waits, and a withdrawal promotes them.
        await page.goto(origin + "/#/programs");
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page
          .getByRole("combobox", { name: "Organization" })
          .selectOption({ label: "Harbor Learning Collective" });
        await page.getByLabel("Program name").fill("Harbor money matters · Summer");
        await page.getByLabel("Organization", { exact: true }).selectOption({ label: "Harbor Learning Collective" });
        await page.getByLabel("Purpose and learning outcomes").fill("Plan and track a household budget.");
        await page.getByLabel("Intended audience").fill("Harbor adult learners");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Learning experience").selectOption("workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByText("Planning · not configured", { exact: true }).waitFor();
        const summerId = /program=(program-\d+)/.exec(page.url())?.[1];
        await page.getByRole("button", { name: "Set up program and class", exact: true }).click();
        await page
          .getByRole("combobox", { name: "Curriculum source", exact: true })
          .selectOption({ label: "Harbor Financial Basics" });
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("1");
        await hostSite.selectOption("site-1");
        await page.getByLabel("First session date").fill("2027-06-05");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await switchTo(/Danielle Mitchell/);
        await page.goto(origin + "/#/community/classes/" + summerId);
        await page.getByRole("button", { name: "Confirm free registration", exact: true }).click();
        await page.waitForURL("**/#/personal-learning/classes/" + summerId);
        await switchTo(/Evelyn Brooks/);
        await page.goto(origin + "/#/community/classes/" + summerId);
        await page.getByText("This Class is full.", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Confirm free registration", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Join waitlist", exact: true }).click();
        const waiting = "You are number 1 on the waitlist. When a seat opens, it is held for you to accept.";
        await page.getByText(waiting, { exact: true }).waitFor();
        await page.reload();
        await page.getByText(waiting, { exact: true }).waitFor();
        await switchTo(/Danielle Mitchell/);
        await page.goto(origin + "/#/personal-learning/classes/" + summerId);
        await page.getByRole("button", { name: "Change enrollment", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Change enrollment" })
          .getByRole("button", { name: "Withdraw from class", exact: true })
          .click();
        await page.waitForURL("**/#/learning?section=history");
        // The freed seat is held for Evelyn, who is notified and accepts it; it is not taken for her.
        await switchTo(/Evelyn Brooks/);
        await page.goto(origin + "/#/notifications");
        await page.getByText("A seat is available", { exact: true }).first().waitFor();
        await page.goto(origin + "/#/community/classes/" + summerId);
        await page
          .getByText("A seat is held for you. Accept it to register, or decline it for the next learner.", {
            exact: true,
          })
          .waitFor();
        await page.reload();
        await page.getByRole("button", { name: "Accept seat", exact: true }).click();
        await page.goto(origin + "/#/personal-learning/classes/" + summerId);
        await page.getByRole("heading", { name: "Harbor money matters · Summer", exact: true, level: 1 }).waitFor();
        await page.getByText("Not recorded yet", { exact: true }).waitFor();

        // Substitution: a second instructor takes over the Fall cohort; its records and history stay.
        await switchTo(/Site leader/);
        // Capacity cannot drop below the Fall cohort's two registrations.
        await page.goto(origin + "/#/catalog/setup?program=" + programId);
        const capacityField = page.getByRole("spinbutton", { name: /Local class capacity/ });
        if (!(await capacityField.isVisible()))
          await page.getByRole("button", { name: "Continue", exact: true }).click();
        await capacityField.fill("1");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByText("Enter a whole number from 2 to 500.", { exact: true }).first().waitFor();
        await capacityField.fill("12");
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Marco Diaz");
        await invite.getByRole("textbox", { name: "Email address" }).fill("marco@harbor.example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Instructor");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await page.goto(origin + "/#/organizations/org-1/people");
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await people.getByRole("button", { name: "Actions for Marco Diaz", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await page.goto(origin + "/#/programs?program=" + programId);
        await page.getByRole("button", { name: "Substitute instructor", exact: true }).click();
        const substitute = page.getByRole("dialog", { name: "Substitute instructor" });
        assert.deepEqual(await substitute.getByLabel("New lead instructor").locator("option").allTextContents(), [
          "Marco Diaz",
        ]);
        await substitute.getByRole("button", { name: "Substitute instructor", exact: true }).click();
        await page.getByText("Priya Natarajan → Marco Diaz", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Priya Natarajan → Marco Diaz", { exact: true }).waitFor();
        await switchTo(/Priya Natarajan/);
        await page.getByRole("heading", { name: "Teaching · Priya Natarajan", level: 1 }).waitFor();
        await page.getByRole("link", { name: /Harbor money matters · Spring/ }).waitFor();
        await page.getByRole("link", { name: /Harbor money matters · Summer/ }).waitFor();
        assert.equal(
          await page.getByRole("link", { name: /^Harbor money matters(?! ·)/ }).count(),
          0,
          "the substituted Fall cohort leaves Priya's Classes",
        );
        await page.goto(origin + "/#/teaching/program-classes/" + programId);
        await page
          .getByText("Only the Class's lead instructor, with active access at its site, can teach a published Class.")
          .waitFor();
        await switchTo(/Marco Diaz/);
        // The same pattern that found no Fall cohort for Priya finds it for Marco.
        await page.getByRole("link", { name: /^Harbor money matters(?! ·)/ }).click();
        await page.waitForURL("**/#/teaching/program-classes/" + programId);
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await page
          .getByRole("table", { name: "Roster" })
          .getByRole("row", { name: /Danielle Mitchell.*Completed/ })
          .waitFor();

        // Assessment: completion of the Summer cohort requires attendance and a passing score.
        await switchTo(/Priya Natarajan/);
        await page.goto(origin + "/#/teaching/program-classes/" + summerId);
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        await page
          .getByText("No assessment is set up. Completion is based on attendance only.", { exact: true })
          .waitFor();
        await page.getByRole("button", { name: "Set up assessment", exact: true }).click();
        const setupAssessment = page.getByRole("dialog", { name: "Set up assessment" });
        await setupAssessment.getByLabel("Assessment title").fill("Budget check");
        await setupAssessment.getByLabel("Maximum points").fill("10");
        await setupAssessment.getByLabel("Passing score").fill("11");
        await setupAssessment.getByRole("button", { name: "Save assessment", exact: true }).click();
        await setupAssessment
          .getByText(/Enter a title, a maximum of 1 to 100 whole points/)
          .first()
          .waitFor();
        await setupAssessment.getByLabel("Passing score").fill("7");
        await setupAssessment.getByRole("button", { name: "Save assessment", exact: true }).click();
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        await page
          .getByRole("group", { name: /^Evelyn Brooks/ })
          .getByRole("radio", { name: "Present" })
          .check();
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        const score = page.getByLabel("Evelyn Brooks — Budget check");
        await score.fill("5");
        await score.blur();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        assert.equal(
          await page
            .getByRole("table", { name: "Roster" })
            .getByRole("button", { name: "Actions for Evelyn Brooks" })
            .count(),
          0,
          "below the passing score",
        );
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        await score.fill("8");
        await score.blur();
        await page.reload();
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        assert.equal(await score.inputValue(), "8");
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await page
          .getByRole("table", { name: "Roster" })
          .getByRole("button", { name: "Actions for Evelyn Brooks" })
          .click();
        await page.getByRole("menuitem", { name: "Confirm completion" }).click();
        await page.getByRole("tab", { name: "Gradebook", exact: true }).click();
        await page.getByText("Reopen confirmed completions before changing the assessment.", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Edit assessment", exact: true }).isDisabled(), true);
        await switchTo(/Evelyn Brooks/);
        await page.goto(origin + "/#/personal-learning/classes/" + summerId);
        await page.getByText("8 of 10 points", { exact: true }).waitFor();
        await page.getByText("Confirmed by your instructor", { exact: true }).waitFor();
        await page.goto(origin + "/#/learning/credentials");
        await page
          .getByText("Harbor money matters · Summer · Certificate of completion", { exact: true })
          .first()
          .waitFor();

        // Assisted registration: site staff create a new learner record and register it; the learner is
        // taught, completes and is recognized like any other.
        await switchTo(/Site leader/);
        await page.goto(origin + "/#/programs?program=" + springId);
        await page.getByRole("button", { name: "Register a learner", exact: true }).click();
        const assist = page.getByRole("dialog", { name: "Register a learner" });
        assert.equal(
          await assist.getByLabel("Learner", { exact: true }).inputValue(),
          "learner-1",
          "existing learner records are available",
        );
        await assist.getByLabel("Learner", { exact: true }).selectOption("");
        await assist.getByRole("button", { name: "Register learner", exact: true }).click();
        await assist.getByText("Enter a first name.", { exact: true }).first().waitFor();
        await assist.getByLabel("First name").fill("Rosa");
        await assist.getByLabel("Last name").fill("Alvarez");
        await assist.getByLabel("Learner email").fill("rosa@harbor.example.org");
        await assist.getByRole("button", { name: "Register learner", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.goto(origin + "/#/programs?program=" + summerId);
        await page.getByRole("button", { name: "Register a learner", exact: true }).click();
        await assist
          .getByLabel("Learner", { exact: true })
          .selectOption({ label: "Rosa Alvarez · rosa@harbor.example.org" });
        await assist.getByRole("button", { name: "Join waitlist", exact: true }).click();
        await assist.getByText("Joined the waitlist.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Close Register a learner" }).click();
        await switchTo(/Priya Natarajan/);
        await page.goto(origin + "/#/teaching/program-classes/" + springId);
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        const rosa = page.getByRole("group", { name: /^Rosa Alvarez/ });
        assert.equal(await rosa.count(), 2);
        await rosa.nth(0).getByRole("radio", { name: "Present" }).check();
        await rosa.nth(1).getByRole("radio", { name: "Present" }).check();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        const springRoster = page.getByRole("table", { name: "Roster" });
        await springRoster.getByRole("button", { name: "Actions for Rosa Alvarez", exact: true }).click();
        await page.getByRole("menuitem", { name: "Confirm completion" }).click();
        await springRoster.getByRole("row", { name: /Rosa Alvarez.*Completed/ }).waitFor();
        // Reopening revokes the certificate with a reason; the decision stays in the Class's history and on her record.
        await springRoster.getByRole("button", { name: "Actions for Rosa Alvarez", exact: true }).click();
        await page.getByRole("menuitem", { name: "Reopen completion" }).click();
        const reopenDialog = page.getByRole("dialog", { name: "Reopen completion" });
        await reopenDialog.getByRole("button", { name: "Reopen completion", exact: true }).click();
        await reopenDialog.getByText("Enter why the completion is being reopened.", { exact: true }).first().waitFor();
        await reopenDialog.getByLabel("Reason").fill("Second session attendance belongs to another learner.");
        await reopenDialog.getByRole("button", { name: "Reopen completion", exact: true }).click();
        await springRoster.getByRole("row", { name: /Rosa Alvarez.*Enrolled/ }).waitFor();
        const springClass = page.url();
        await springRoster.getByRole("link", { name: "Rosa Alvarez", exact: true }).click();
        await page.getByRole("heading", { name: "Rosa Alvarez", level: 1 }).waitFor();
        await page.reload();
        await page
          .getByText("Revoked: Second session attendance belongs to another learner.", { exact: false })
          .waitFor();
        await page.goto(springClass);
        await page.getByRole("tab", { name: "Completion history", exact: true }).click();
        const history = page.getByRole("list", { name: "Completion history" });
        await history.getByText("Completion reopened", { exact: true }).waitFor();
        await history
          .getByText(/Certificate revoked: Second session attendance belongs to another learner\./)
          .waitFor();
        // Rosa's and Danielle's confirmations.
        assert.equal(await history.getByText("Completion confirmed", { exact: true }).count(), 2);
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await springRoster.getByRole("button", { name: "Actions for Rosa Alvarez", exact: true }).click();
        await page.getByRole("menuitem", { name: "Confirm completion" }).click();
        await springRoster.getByRole("row", { name: /Rosa Alvarez.*Completed/ }).waitFor();
        await page.getByRole("tab", { name: "Completion history", exact: true }).click();
        await history.getByText("Completion reopened", { exact: true }).waitFor();
        assert.equal(await history.getByText("Completion confirmed", { exact: true }).count(), 3);
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await springRoster.getByRole("link", { name: "Rosa Alvarez", exact: true }).click();
        await page.getByRole("heading", { name: "Rosa Alvarez", level: 1 }).waitFor();
        await page.reload();
        await page.getByText("Harbor money matters · Spring", { exact: true }).first().waitFor();
        await page.getByText("Harbor money matters · Spring · Certificate of completion", { exact: false }).waitFor();
        // Instructors view the record; site staff correct it, and its Classes and certificate stay with it.
        assert.equal(await page.getByRole("button", { name: "Edit learner record" }).count(), 0);
        const rosaRecord = page.url();
        await switchTo(/Site leader/);
        await page.goto(rosaRecord);
        await page.getByRole("button", { name: "Edit learner record", exact: true }).click();
        const editLearner = page.getByRole("dialog", { name: "Edit learner record" });
        await editLearner.getByLabel("Last name").fill("");
        await editLearner.getByRole("button", { name: "Save learner record", exact: true }).click();
        await editLearner.getByText("Enter a last name.", { exact: true }).first().waitFor();
        await editLearner.getByLabel("Last name").fill("Alvarez-Reyes");
        await editLearner.getByRole("button", { name: "Save learner record", exact: true }).click();
        await page.reload();
        await page.getByRole("heading", { name: "Rosa Alvarez-Reyes", level: 1 }).waitFor();
        await page.getByText("Harbor money matters · Spring · Certificate of completion", { exact: false }).waitFor();

        // Authority derives from grants: a created Site leader administers only the organization of their grant.
        await page.goto(origin + "/#/organizations/org-1/sites/site-1");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Lena Ortiz");
        await invite.getByRole("textbox", { name: "Email address" }).fill("lena@harbor.example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Site leader");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await page.goto(origin + "/#/organizations/org-1/people");
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await people.getByRole("button", { name: "Actions for Lena Ortiz", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await people.getByRole("row", { name: /Lena Ortiz.*Site leader.*Harbor Main Campus.*Active/ }).waitFor();
        await switchTo(/Lena Ortiz/);
        await page.waitForURL("**/#/organizations/org-1");
        await page.reload();
        await page.getByRole("heading", { name: "Harbor Learning Collective", level: 1 }).waitFor();
        await page.getByRole("button", { name: "Edit organization", exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/org-1/sites/site-2");
        await page.getByRole("button", { name: "Edit site", exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/center/faculty");
        assert.deepEqual(await page.getByLabel("Host site").locator("option").allTextContents(), [
          "Harbor Main Campus",
          "Harbor Waterfront Annex",
        ]);
        // Her organization's curriculum and Programs, and only those.
        await page.goto(origin + "/#/organizations/org-1/curriculum");
        await page.getByRole("table", { name: "Curriculum library" }).getByText("Harbor Financial Basics").waitFor();
        await page.goto(origin + "/#/curriculum");
        await page
          .getByText("Lena Ortiz's active role grants do not include this workspace.", { exact: false })
          .waitFor();
        await page.goto(origin + "/#/curriculum/digital");
        await page
          .getByText("This curriculum belongs to an organization your active role grants do not administer.")
          .waitFor();
        await page.goto(origin + "/#/programs");
        await page.getByText("Harbor Learning Collective", { exact: true }).first().waitFor();
        const programChoices = await page.getByLabel("Program", { exact: true }).locator("option").allTextContents();
        assert.ok(
          programChoices.length >= 3 && programChoices.every((name) => name.startsWith("Harbor money matters")),
          programChoices.join(),
        );
        // Records outside the grant are read-only or withheld.
        await page.goto(origin + "/#/organizations/org-2");
        await page.getByRole("heading", { name: "Tidewater Learning Cooperative", level: 1 }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Edit organization" }).count(), 0);
        await page.goto(origin + "/#/organizations/org-2/people");
        await page.getByText(/do not include administration of this organization/).waitFor();
        await page.goto(origin + "/#/organizations/community");
        await page.getByRole("heading", { name: "Community Learning Network", level: 1 }).waitFor();
        assert.equal(await page.getByRole("link", { name: "People directory" }).count(), 0);
        await page.goto(origin + "/#/site-overview");
        await page
          .getByText("Lena Ortiz's active role grants do not include this workspace.", { exact: false })
          .waitFor();
        // An organization Lena establishes is hers to administer, not the seeded site leader's.
        await page.goto(origin + "/#/organizations");
        await page.getByRole("button", { name: "Create organization", exact: true }).click();
        await createOrganization.getByLabel("Organization name").fill("Ortiz Learning Lab");
        await createOrganization.getByRole("button", { name: "Create organization", exact: true }).click();
        await page.waitForURL(/#\/organizations\/org-\d+$/);
        const ortizOrganizationId = /\/organizations\/(org-\d+)$/.exec(page.url())?.[1];
        assert.ok(ortizOrganizationId, page.url());
        await page.getByRole("button", { name: "Edit organization", exact: true }).waitFor();
        await switchTo(/^Site leader/);
        await page.goto(origin + "/#/organizations/" + ortizOrganizationId);
        await page.getByRole("heading", { name: "Ortiz Learning Lab", level: 1 }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Edit organization" }).count(), 0);
        await page.goto(origin + "/#/organizations/org-1/people");
        await people.getByRole("button", { name: "Actions for Lena Ortiz", exact: true }).click();
        await page.getByRole("menuitem", { name: "Deactivate site access", exact: true }).click();
        await page.getByRole("button", { name: /^Switch workspace:/ }).click();
        const switcher = page.getByRole("dialog", { name: "Switch workspace", exact: true });
        await switcher.getByRole("button", { name: /Priya Natarajan/ }).waitFor();
        assert.equal(
          await switcher.getByRole("button", { name: /Lena Ortiz/ }).count(),
          0,
          "inactive access ends acting",
        );
        await page.keyboard.press("Escape");
      },
    },
    {
      name: "public-community-and-sign-in",
      signedIn: false,
      run: async () => {
        async function signOut() {
          await page.getByRole("button", { name: "Account menu" }).click();
          await page.getByRole("menuitem", { name: "Sign out", exact: true }).click();
          await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        }
        await page.goto(origin + "/#/community/classes/demo-shcu-digital");
        await page.getByRole("heading", { name: "Digital Skills & AI Foundations", exact: true }).waitFor();
        await verifySurface("public-shcu-class", false);
        await page
          .getByRole("region", { name: "Your instructor" })
          .getByRole("link", { name: "Maya Thompson", exact: true })
          .waitFor();
        await page
          .getByRole("region", { name: "About the provider" })
          .getByRole("heading", { name: "South Hayward Community University", exact: true })
          .waitFor();
        assert.equal(await page.locator("[data-entity-card] a a").count(), 0);
        await page.getByRole("button", { name: "Back", exact: true }).waitFor();
        await page.getByRole("heading", { name: "About this class", exact: true }).waitFor();
        await page
          .getByRole("region", { name: "What you'll learn", exact: true })
          .getByText("Recognize common digital tools and their uses.")
          .waitFor();
        await page
          .getByRole("region", { name: "Class outline", exact: true })
          .getByText("AI basics", { exact: true })
          .waitFor();
        await page.getByRole("region", { name: "Before you attend", exact: true }).waitFor();
        await page
          .getByRole("complementary", { name: "Registration and schedule", exact: true })
          .getByText("Free", { exact: true })
          .waitFor();
        assert.equal(await page.getByRole("button", { name: "Return", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Share class", exact: true }).click();
        await page.getByRole("dialog", { name: "Share class", exact: true }).waitFor();
        assert.equal(
          await page.getByRole("textbox", { name: "Public class link" }).inputValue(),
          origin + "/#/community/classes/demo-shcu-digital",
        );
        await page.getByRole("button", { name: "Close Share class", exact: true }).click();
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("public-shcu-class-mobile", false);
        await page.setViewportSize({ width: 1440, height: 900 });
        assert.equal(await page.locator("[data-record-presentation=profile] img").count(), 3);
        await page
          .locator("[data-record-presentation=profile]")
          .getByRole("link", { name: "South Hayward Community University", exact: true })
          .click();
        await page.getByRole("heading", { name: "South Hayward Community University", exact: true }).waitFor();
        await page
          .getByRole("region", { name: "What you can learn", exact: true })
          .getByText("Digital literacy", { exact: true })
          .waitFor();
        await verifySurface("public-shcu-institution", false);
        // Scrolling the header away keeps its commands and tabs in reach.
        const pinned = page.getByRole("group", { name: "South Hayward Community University actions", exact: true });
        assert.equal(await pinned.count(), 0);
        await page.mouse.move(700, 600);
        await page.mouse.wheel(0, 700);
        await pinned.getByRole("button", { name: "Share South Hayward Community University", exact: true }).click();
        await page.getByRole("dialog", { name: "Share institution", exact: true }).waitFor();
        assert.match(await page.getByLabel("Public page link").inputValue(), /#\/community\/institutions\/shcu$/);
        await page.getByRole("button", { name: "Close Share institution", exact: true }).click();
        await pinned.getByRole("tab", { name: "Faculty", exact: true }).click();
        await page
          .getByRole("tabpanel", { name: "Faculty", exact: true })
          .getByRole("link", { name: /Maya Thompson/ })
          .click();
        await page.getByRole("heading", { name: "Maya Thompson", exact: true }).waitFor();
        await assertPageArrival();
        await page
          .getByText("Guided demonstrations, practical exercises and time to review unfamiliar concepts.")
          .waitFor();
        await page
          .getByRole("region", { name: "Teaching and learning portfolio", exact: true })
          .getByText("Topics", { exact: true })
          .waitFor();
        await page
          .getByRole("region", { name: "Related programs", exact: true })
          .getByRole("link", { name: "Digital Confidence", exact: true })
          .waitFor();
        await verifySurface("public-shcu-faculty", false);
        await page
          .locator("[data-record-presentation=profile]")
          .getByRole("link", { name: "South Hayward Community University", exact: true })
          .click();
        await page.getByRole("tab", { name: "Learning", exact: true }).click();
        await page
          .getByRole("tabpanel", { name: "Learning", exact: true })
          .getByRole("link", { name: /Digital Confidence/ })
          .click();
        await page.getByRole("heading", { level: 1, name: "Digital Confidence", exact: true }).waitFor();
        await page
          .getByRole("region", { name: "Explore the learning pathway", exact: true })
          .getByRole("link", { name: "Digital Skills & AI Foundations", exact: true })
          .waitFor();
        await page
          .getByRole("region", { name: "Meet the faculty", exact: true })
          .getByRole("link", { name: "Maya Thompson", exact: true })
          .waitFor();
        await verifySurface("public-shcu-program", false);
        await page
          .locator("[data-record-presentation=profile]")
          .getByRole("link", { name: "South Hayward Community University", exact: true })
          .click();
        await page.getByRole("tab", { name: "Overview", exact: true }).waitFor();
        await page.getByRole("link", { name: "SHCU reference site", exact: true }).first().click();
        await page.getByRole("heading", { name: "SHCU reference site", exact: true }).waitFor();
        await verifySurface("public-shcu-site", false);
        await page
          .locator("[data-record-presentation=profile]")
          .getByRole("link", { name: "South Hayward Community University", exact: true })
          .click();
        await page.getByRole("heading", { name: "South Hayward Community University", exact: true }).waitFor();
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("public-shcu-institution-mobile", false);
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.reload();
        await page.getByRole("heading", { name: "South Hayward Community University", exact: true }).waitFor();
        await page.getByRole("link", { name: "Digital Skills & AI Foundations", exact: true }).click();
        await page.getByRole("heading", { name: "Digital Skills & AI Foundations", exact: true }).waitFor();
        await page.goto(origin);
        await page.getByRole("heading", { name: "Sign in to Becomuna", exact: true }).waitFor();
        assert.equal(await page.locator("[data-product-shell]").count(), 0);
        assert.equal(await page.getByRole("main").count(), 1);
        await page.screenshot({ path: "artifacts/reference-application/login.png", fullPage: true });
        await page.setViewportSize({ width: 320, height: 900 });
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth));
        await page.screenshot({ path: "artifacts/reference-application/login-mobile.png", fullPage: true });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Explore programs and locations", exact: true }).click();
        await page.getByRole("heading", { name: "South Hayward Community University", exact: true }).waitFor();
        await page.getByRole("button", { name: "Back", exact: true }).click();
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        await page.getByRole("button", { name: "Preview missing access link", exact: true }).click();
        await page.getByRole("heading", { name: "Confirm access", exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Sign in securely", exact: true }).isDisabled(), true);
        await page.getByRole("button", { name: "Request a new access link", exact: true }).click();
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        await page.getByRole("button", { name: "Create a personal account", exact: true }).click();
        await page.getByRole("heading", { name: "Create a personal account", exact: true }).waitFor();
        const continueRegistration = page.getByRole("button", { name: "Continue", exact: true });
        assert.equal(await continueRegistration.isDisabled(), true);
        await page.getByLabel(/First name/).fill("Riley");
        await page.getByLabel(/Last name/).fill("Morgan");
        await page.getByRole("textbox", { name: "Email address" }).fill("riley@example.com");
        await page.getByRole("checkbox", { name: /I am at least 18/ }).check();
        assert.equal(await continueRegistration.isDisabled(), false);
        await continueRegistration.click();
        await page.getByText("Use a fictional example.test email address.", { exact: true }).waitFor();
        await page.getByRole("textbox", { name: "Email address" }).fill("riley@example.test");
        await verifySurface("personal-registration", false);
        await page.setViewportSize({ width: 390, height: 900 });
        await verifySurface("personal-registration-mobile", false);
        await page.setViewportSize({ width: 1440, height: 900 });
        await continueRegistration.click();
        await page.getByRole("heading", { name: "Confirm access", exact: true }).waitFor();
        await verifySurface("access-confirmation", false);
        await page.getByRole("button", { name: "Sign in securely", exact: true }).click();
        await page.getByRole("heading", { name: /, Riley\.$/, level: 1 }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: /, Riley\.$/, level: 1 }).waitFor();
        // The new account is its own learner record: none of the seeded adult learner's records appear.
        await page
          .getByRole("button", { name: /^Switch workspace:/ })
          .getByText("Riley Morgan")
          .waitFor();
        assert.equal(
          await page
            .getByRole("button", { name: /Account menu/ })
            .locator("img")
            .count(),
          0,
          "a new learner shows initials, not another learner's portrait",
        );
        await page.goto(origin + "/#/learning");
        await page.getByRole("heading", { name: "My Learning", level: 1 }).waitFor();
        // The seeded adult learner's enrollments, program membership and badge are not this learner's.
        await page.getByText("Total classes", { exact: true }).waitFor();
        assert.equal(await page.getByText("Community Wellness Pathway").count(), 0, "another learner's program");
        assert.equal(await page.getByText("Budgeting and saving").count(), 0, "another learner's badge");
        await page.goto(origin + "/#/calendar");
        await page.getByRole("heading", { name: "Calendar", level: 1 }).waitFor();
        // The new learner registers for a Class themselves; it is theirs alone.
        await page.goto(origin + "/#/community/classes/demo-ira-rollovers");
        await page.getByRole("button", { name: "Continue to registration", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Make learning personal", exact: true })
          .getByRole("button", { name: "Skip and register", exact: true })
          .click();
        await page.waitForURL("**/#/personal-learning/classes/demo-ira-rollovers");
        await page.goto(origin + "/#/learning?section=classes");
        await page.getByRole("heading", { name: "Understanding IRA Rollovers", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Understanding IRA Rollovers", exact: true }).waitFor();
        await signOut();
        await page.getByRole("textbox", { name: "Email address" }).fill("riley@example.test");
        await page.getByLabel("Access code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByRole("heading", { name: /, Riley\.$/, level: 1 }).waitFor();
        await signOut();

        // Two created learners: their own calendar, invitations, community event registrations and
        // recommendations, addressed to each other and isolated from the seeded learners.
        await page.getByRole("button", { name: "Create a personal account", exact: true }).click();
        await page.getByLabel(/First name/).fill("Avery");
        await page.getByLabel(/Last name/).fill("Lee");
        await page.getByRole("textbox", { name: "Email address" }).fill("avery@example.test");
        await page.getByRole("checkbox", { name: /I am at least 18/ }).check();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Sign in securely", exact: true }).click();
        await page.getByRole("heading", { name: /, Avery\.$/, level: 1 }).waitFor();
        await signOut();
        const signInLearner = async (email, name) => {
          await page.getByRole("textbox", { name: "Email address" }).fill(email);
          await page.getByLabel("Access code").fill("000000");
          await page.getByRole("button", { name: "Sign in", exact: true }).click();
          await page.getByRole("heading", { name: new RegExp(", " + name + "\\.$"), level: 1 }).waitFor();
        };
        await signInLearner("riley@example.test", "Riley");
        await page.goto(origin + "/#/calendar");
        await page.getByRole("button", { name: "Create event", exact: true }).click();
        const createEvent = page.getByRole("dialog", { name: "Create event" });
        await createEvent.getByLabel(/^Title/).fill("Budget study session");
        await createEvent.getByRole("button", { name: "Avery Lee", exact: true }).click();
        await createEvent.getByRole("button", { name: "Save event", exact: true }).click();
        await page.reload();
        await page.getByText("Budget study session").first().waitFor();
        await page.goto(origin + "/#/events/site-1");
        await page.getByRole("button", { name: "Register", exact: true }).click();
        await page.getByText("Your place is confirmed.", { exact: true }).waitFor();
        await page.goto(origin + "/#/community/classes/demo-social-security");
        await page.getByRole("button", { name: "Share class", exact: true }).click();
        const shareToAvery = page.getByRole("dialog", { name: "Share class", exact: true });
        await shareToAvery
          .getByRole("combobox", { name: "Recommend to another learner" })
          .selectOption({ label: "Avery Lee" });
        await shareToAvery.getByRole("button", { name: "Send recommendation", exact: true }).click();
        await shareToAvery
          .getByText("Recommendation added to the recipient’s notifications.", { exact: true })
          .waitFor();
        await page.getByRole("button", { name: "Close Share class", exact: true }).click();
        await signOut();
        await signInLearner("avery@example.test", "Avery");
        await page.goto(origin + "/#/notifications");
        await page.getByText("Riley Morgan · Making Sense of Social Security", { exact: true }).first().waitFor();
        await page.getByText("Budget study session", { exact: true }).first().waitFor();
        // Riley's event registration is Riley's: Avery can still register.
        await page.goto(origin + "/#/events/site-1");
        await page.getByRole("button", { name: "Register", exact: true }).waitFor();
        await signOut();
        await page.getByRole("textbox", { name: "Email address" }).fill("visitor@example.test");
        await page.getByRole("button", { name: "Email me an access link", exact: true }).click();
        await page.getByRole("heading", { name: "Confirm access", exact: true }).waitFor();
        await page.getByText(/If this fictional address is eligible, its access link is ready/).waitFor();
        await page.getByRole("button", { name: "Sign in securely", exact: true }).click();
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await signOut();
        await page.getByRole("button", { name: "Create a site", exact: true }).click();
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        assert.equal(await page.getByLabel("Account", { exact: true }).inputValue(), "siteHome");
        await page.getByLabel("Access code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        // Creating a site starts by establishing its organization (journey blank-slate-institution continues it).
        await page.getByRole("dialog", { name: "Create organization" }).getByLabel("Organization name").waitFor();
        await page.getByRole("button", { name: "Close Create organization" }).click();
        await signOut();
        await page.getByLabel("Access code").fill("111111");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByText("Enter access code 000000.", { exact: true }).waitFor();
        await page.getByLabel("Access code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.goto(origin + "/#/community/institutions/shcu");
        const follow = page.getByRole("button", { name: "Follow South Hayward Community University", exact: true });
        await follow.and(page.locator("[aria-pressed=false]")).click();
        await page.getByRole("switch", { name: "Receive institutional announcements in-app" }).check();
        await page.reload();
        await follow.and(page.locator("[aria-pressed=true]")).waitFor();
        assert.equal(
          await page.getByRole("switch", { name: "Receive institutional announcements in-app" }).isChecked(),
          true,
        );
        await verifySurface("institution-follow-preferences");
        await follow.click();
        await follow.and(page.locator("[aria-pressed=false]")).waitFor();
        await verifyIntelligence(page, origin, verifySurface);
      },
    },
    {
      name: "home-personas",
      signedIn: true,
      run: async () => {
        // Render every existing home persona at desktop, tablet and mobile sizes.
        for (const [persona, route] of [
          ["student", "/"],
          ["adult", "/adult"],
          ["older-adult", "/older-adult"],
          ["guardian", "/family"],
          ["teacher", "/teaching"],
          ["educator", "/teaching/practice"],
          ["facilitator", "/facilitation"],
          ["registrar", "/registrar"],
          ["site-leader", "/site-overview"],
          ["national-executive", "/intelligence"],
          ["shcu-executive", "/executive/shcu"],
          ["platform", "/platform/accounts"],
        ]) {
          await page.setViewportSize({ width: 1440, height: 900 });
          await page.goto(origin + "/#" + route);
          await page.locator(".can-home-hero").waitFor();
          assert.equal(await page.getByRole("link", { name: "Explore featured class", exact: true }).count(), 0);
          assert.equal(await page.getByRole("region", { name: "Community highlights", exact: true }).count(), 0);
          if (persona !== "national-executive") {
            await page.locator("[data-dashboard-primary]").first().waitFor();
            if (["student", "adult", "older-adult"].includes(persona)) {
              const agenda = page.getByRole("region", { name: "Your agenda", exact: true });
              await agenda.waitFor();
              assert.equal(await agenda.getByRole("link", { name: "View calendar" }).count(), 1);
              assert.equal(await page.getByRole("region", { name: "Calendar", exact: true }).count(), 0);
            } else {
              const calendar = page.locator("[data-dashboard-rail] #home-calendar");
              if (await calendar.count()) {
                assert.equal(await calendar.count(), 1);
                assert.equal(await calendar.getByRole("table").count(), 1);
                const day = calendar.getByRole("button", { name: /^Tuesday, December 8, 2026/ });
                await day.click();
                assert.equal(await day.getAttribute("aria-pressed"), "true");
                assert.match(
                  await calendar.getByRole("link", { name: "View calendar" }).getAttribute("href"),
                  /2026-12-08/,
                );
              } else {
                // Action-first homes use the shared agenda instead of an empty miniature month grid.
                await page
                  .getByRole("region", { name: /agenda|schedule/i })
                  .first()
                  .waitFor();
              }
            }
          }
          for (const [width, height, label] of [
            [1440, 900, "desktop"],
            [768, 1024, "tablet"],
            [390, 844, "mobile"],
          ]) {
            await page.setViewportSize({ width, height });
            const heroSpacing = await page.locator(".can-home-hero").evaluate((hero) => {
              const style = getComputedStyle(hero);
              return {
                minimum: Number.parseFloat(style.minHeight),
                top: Number.parseFloat(style.paddingTop),
                bottom: Number.parseFloat(style.paddingBottom),
                fits: hero.scrollHeight <= hero.clientHeight + 1,
              };
            });
            assert.equal(heroSpacing.minimum, width < 640 ? 0 : 176);
            assert.equal(heroSpacing.top, width < 640 ? 16 : 20);
            assert.equal(heroSpacing.bottom, heroSpacing.top);
            assert.ok(heroSpacing.fits, persona + " " + label + " hero content fits");
            const edge = width < 640 ? 12 : 16;
            const pagePadding = await page.getByRole("main").evaluate((main) => {
              const style = getComputedStyle(main);
              return [style.paddingTop, style.paddingLeft, style.paddingRight].map(Number.parseFloat);
            });
            assert.ok(
              pagePadding.every((padding) => Math.abs(padding - edge) < 0.5),
              persona + " " + label + " page edges",
            );
            if (persona !== "national-executive") {
              const blockGaps = await page
                .locator(".can-dashboard-grid")
                .first()
                .evaluate((grid) => {
                  const regions = [
                    grid,
                    ...grid.querySelectorAll(
                      ":scope > [data-dashboard-primary], :scope > [data-dashboard-rail], " +
                        ":scope > [data-dashboard-primary] > .v7-stack, :scope > [data-dashboard-rail] > .v7-stack, " +
                        ":scope > [data-dashboard-primary] > .v7-stack > .v7-grid, " +
                        ":scope > [data-dashboard-primary] > .v7-stack > section > .v7-stack, " +
                        ":scope > [data-dashboard-primary] > .v7-stack > section > .v7-stack > .v7-grid",
                    ),
                  ];
                  return regions.flatMap((region) => {
                    const style = getComputedStyle(region);
                    return [style.rowGap, style.columnGap].map(Number.parseFloat);
                  });
                });
              assert.ok(
                blockGaps.every((gap) => Math.abs(gap - 12) < 0.5),
                persona + " " + label + " dashboard gap",
              );
              if (persona === "student") {
                const hero = await page.locator(".can-home-hero").boundingBox();
                const dashboard = await page.locator(".can-dashboard").first().boundingBox();
                assert.ok(hero && dashboard);
                assert.ok(Math.abs(dashboard.y - (hero.y + hero.height) - 12) < 1, "hero to dashboard gap");
              }
            }
            const activityHeroes = await page.locator("[data-activity-hero]").evaluateAll((heroes) =>
              heroes.flatMap((hero) => {
                const primary = hero.querySelector("[data-activity-hero-primary]");
                const context = hero.querySelector("[data-activity-hero-context]");
                if (!primary || !context) return [];
                const a = primary.getBoundingClientRect();
                const b = context.getBoundingClientRect();
                const style = getComputedStyle(context);
                const rem = Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
                const split = hero.clientWidth >= 42 * rem;
                return [
                  {
                    aligned: split ? Math.abs(a.top - b.top) < 1 : Math.abs(a.bottom - b.top) < 1,
                    divider: split
                      ? Number.parseFloat(style.borderInlineStartWidth)
                      : Number.parseFloat(style.borderBlockStartWidth),
                    fits:
                      primary.scrollWidth <= primary.clientWidth + 1 && context.scrollWidth <= context.clientWidth + 1,
                  },
                ];
              }),
            );
            for (const hero of activityHeroes) {
              assert.ok(hero.aligned && hero.divider === 1 && hero.fits, persona + " " + label + " activity hero");
            }
            if (persona === "teacher" && label === "mobile") {
              const collection = page.getByRole("region", { name: "Assigned class cards" });
              await collection.waitFor();
              const dimensions = await collection.evaluate((element) => ({
                width: element.clientWidth,
                content: element.scrollWidth,
                snap: getComputedStyle(element).scrollSnapType,
              }));
              assert.ok(dimensions.content > dimensions.width && dimensions.snap !== "none");
              await collection.evaluate((element) =>
                element.scrollBy({ left: element.clientWidth, behavior: "instant" }),
              );
              assert.ok(await collection.evaluate((element) => Math.abs(element.scrollLeft) > 0));
              await collection.evaluate((element) => element.scrollTo({ left: 0, behavior: "instant" }));
              await page.getByRole("navigation", { name: "Mobile primary destinations" }).waitFor();
            }
            await verifySurface("home-consistency-" + persona + "-" + label);
          }
        }
        await page.setViewportSize({ width: 1440, height: 900 });
      },
    },
    {
      name: "adult-home-and-credentials",
      signedIn: true,
      run: async () => {
        // Adult home is a concise schedule and discovery preview, not the full class catalog.
        for (const route of ["/adult", "/older-adult"]) {
          await page.goto(origin + "/#" + route);
          const discover = page.getByRole("region", { name: "Discover learning", exact: true });
          await discover.waitFor();
          assert.equal(
            await page
              .locator("[data-dashboard-primary]")
              .getByRole("region", { name: "Discover learning", exact: true })
              .count(),
            1,
          );
          await page.getByRole("region", { name: "Your agenda", exact: true }).waitFor();
          assert.equal(await page.getByRole("region", { name: "Calendar", exact: true }).count(), 0);
          const discoveryCards = discover.locator('[data-dashboard-preview="card"]');
          assert.ok((await discoveryCards.count()) > 0 && (await discoveryCards.count()) <= 4);
          const classCards = discoveryCards.filter({
            has: page.getByRole("button", { name: "Share class", exact: true }),
          });
          assert.ok((await classCards.count()) > 0);
          for (const card of await classCards.all()) {
            const share = card.getByRole("button", { name: "Share class", exact: true });
            const save = card.getByRole("button", { name: /^(Save for later|Remove saved class)$/ });
            assert.equal((await share.textContent()).trim(), "");
            assert.equal((await save.textContent()).trim(), "");
            assert.equal(await card.getByRole("link", { name: /^(Register|Enroll|Apply)$/ }).count(), 1);
            assert.equal(await card.locator("a a, a button").count(), 0);
            assert.equal(await card.locator("[data-entity-card]").count(), 1);
            assert.ok(
              ["flex-end", "flow-end", "end"].includes(
                await card
                  .locator("[data-entity-card-actions]")
                  .evaluate((node) => getComputedStyle(node).justifyContent),
              ),
            );
          }
          if (route === "/adult") {
            const first = classCards.first();
            const save = first.getByRole("button", { name: "Save for later", exact: true });
            await save.click();
            const unsave = first.getByRole("button", { name: "Remove saved class", exact: true });
            await unsave.waitFor();
            assert.equal(await unsave.getAttribute("aria-pressed"), "true");
            await unsave.click();
            await first.getByRole("button", { name: "Share class", exact: true }).click();
            await page.getByRole("dialog", { name: "Share class", exact: true }).waitFor();
            await page.getByRole("button", { name: "Close Share class", exact: true }).click();
            const earned = page
              .getByRole("region", { name: "Learning momentum" })
              .locator("[data-credential-navigation=card]");
            const badgeDestination = "#/learning/credentials?record=danielle-budgeting-badge";
            assert.equal(
              await earned.getByRole("link", { name: "Budgeting and saving", exact: true }).getAttribute("href"),
              badgeDestination,
            );
            await earned.scrollIntoViewIfNeeded();
            assert.ok(await page.evaluate(() => window.scrollY > 0), "credential journey must start below the fold");
            await clickCredentialArtwork(earned);
            await page.waitForURL("**/" + badgeDestination);
            await page.getByRole("heading", { name: "Budgeting and saving", exact: true, level: 1 }).waitFor();
            await assertPageArrival();
            await page.reload();
            await page.getByRole("heading", { name: "Budgeting and saving", exact: true, level: 1 }).waitFor();
            await page.getByRole("region", { name: "About this achievement" }).waitFor();
            await page.goBack();
            await page.waitForURL("**/#/adult");
            await discover.waitFor();
          }
          await discover.getByRole("link", { name: "Personalize recommendations", exact: true }).waitFor();
          await verifySurface(route.slice(1) + "-home-rail");
          await page.setViewportSize({ width: 320, height: 900 });
          await verifySurface(route.slice(1) + "-home-rail-mobile");
          await page.setViewportSize({ width: 1440, height: 900 });
          await discover.getByRole("link", { name: "Explore", exact: true }).click();
          await page.getByRole("heading", { name: "My Learning", exact: true }).waitFor();
          await page.waitForURL("**/#/learning?section=discover");
          await page.getByRole("tab", { name: "Explore", exact: true, selected: true }).waitFor();
          await page.reload();
          await page.getByRole("tab", { name: "Explore", exact: true, selected: true }).waitFor();
          const collections = page.getByRole("region", { name: "Curated learning collections", exact: true });
          assert.equal(await collections.getByRole("article").count(), 3);
          await collections.getByRole("button", { name: "Explore Financial confidence", exact: true }).click();
          await collections.getByRole("region", { name: "Financial confidence", exact: true }).waitFor();
          await collections.getByRole("combobox", { name: "Explore a collection" }).selectOption("");
          await collections.getByRole("button", { name: "Explore Financial confidence", exact: true }).waitFor();
          const catalog = page.getByRole("region", { name: "Discover your next class", exact: true });
          const search = catalog.getByRole("searchbox", { name: "Find a class" });
          const initialCount = await catalog.getByRole("article").count();
          assert.ok(initialCount > 0);
          await search.fill("no-matching-class-test");
          await catalog.getByText("0 classes found", { exact: true }).waitFor();
          assert.equal(await catalog.getByRole("article").count(), 0);
          await catalog.getByRole("button", { name: "Clear filters", exact: true }).click();
          assert.equal(await search.inputValue(), "");
          assert.equal(await catalog.getByRole("article").count(), initialCount);
          const format = catalog.getByRole("combobox", { name: "Learning format" });
          await format.selectOption("Hybrid");
          assert.ok((await catalog.getByRole("article").count()) > 0);
          assert.ok((await catalog.getByRole("article").count()) < initialCount);
          await catalog.getByRole("button", { name: "Clear filters", exact: true }).click();
          assert.equal(await format.inputValue(), "");
          await page.getByRole("tab", { name: "Overview", exact: true }).click();
          if (route === "/adult") {
            const recommendations = page.getByRole("region", { name: "Recommended for you", exact: true });
            const workshop = recommendations
              .getByRole("article")
              .filter({ has: page.getByRole("heading", { name: "Understanding IRA Rollovers", exact: true }) });
            await workshop.waitFor();
            const titleLink = workshop.getByRole("link", { name: "Understanding IRA Rollovers", exact: true });
            const organizationLink = workshop.getByRole("link", { name: "Community Learning Network", exact: true });
            await page.mouse.move(0, 0);
            for (const entityLink of [titleLink, organizationLink]) {
              assert.equal(await entityLink.evaluate((node) => getComputedStyle(node).textDecorationLine), "none");
              await entityLink.hover();
              assert.equal(await entityLink.evaluate((node) => getComputedStyle(node).textDecorationLine), "underline");
              await page.mouse.move(0, 0);
            }
            const save = workshop.getByRole("button", { name: "Save for later", exact: true });
            const share = workshop.getByRole("button", { name: "Share class", exact: true });
            await save.waitFor();
            await share.waitFor();
            assert.equal((await save.textContent()).trim(), "");
            assert.equal((await share.textContent()).trim(), "");
            assert.equal(
              await workshop.getByRole("link", { name: "Register", exact: true }).getAttribute("href"),
              await workshop
                .getByRole("link", { name: "Understanding IRA Rollovers", exact: true })
                .getAttribute("href"),
            );
            await save.click();
            const unsave = workshop.getByRole("button", { name: "Remove saved class", exact: true });
            await unsave.waitFor();
            assert.equal(await unsave.getAttribute("aria-pressed"), "true");
            await unsave.click();
            await share.click();
            await page.getByRole("dialog", { name: "Share class", exact: true }).waitFor();
            await page.getByRole("button", { name: "Close Share class", exact: true }).click();
            await verifySurface("learning-discovery-cards");
            const badge = page.getByRole("link", { name: "Budgeting and saving", exact: true });
            await badge.waitFor();
            await verifySurface("my-learning-achievements");
            await badge.click();
            await page.waitForURL("**/#/learning/credentials?record=danielle-budgeting-badge");
            await page.getByRole("heading", { name: "Budgeting and saving", exact: true, level: 1 }).waitFor();
            await page
              .getByRole("region", { name: "About this achievement" })
              .getByText("Budget planning", { exact: true })
              .waitFor();
            await page
              .getByRole("region", { name: "How this was earned" })
              .getByText("Budgeting", { exact: true })
              .waitFor();
            await page
              .getByRole("region", { name: "How this was earned" })
              .getByText("Saving", { exact: true })
              .waitFor();
            await page
              .getByRole("region", { name: "Related achievements" })
              .getByRole("link", { name: "Financial Wellness", exact: true })
              .waitFor();
            await page.getByText("Not available for this reference credential", { exact: true }).waitFor();
            await verifySurface("digital-badge-profile");
            await page.getByRole("button", { name: "Back to My Learning", exact: true }).click();
            await badge.waitFor();
            await page.goto(origin + "/#/learning/credentials");
            const walletCard = page.locator("[data-credential-navigation=card]").filter({ has: badge });
            await clickCredentialArtwork(walletCard);
            await page.getByRole("heading", { name: "Budgeting and saving", exact: true, level: 1 }).waitFor();
            await page
              .getByRole("region", { name: "Related achievements" })
              .getByRole("link", { name: "Financial Wellness", exact: true })
              .click();
            await page.getByRole("heading", { name: "Financial Wellness", exact: true, level: 1 }).waitFor();
            await assertPageArrival();
          }
        }

        // Enrollment changes: an active personal Class can be transferred or withdrawn; history is retained.
        await page.goto(origin + "/#/adult");
        await page.goto(origin + "/#/personal-learning/classes/demo-community");
        await page.getByRole("heading", { name: "Community Health Education", exact: true, level: 1 }).waitFor();
        // Private activity notes persist for this learner only.
        await page.getByRole("tab", { name: "My notes", exact: true }).click();
        const activityNotes = page.getByRole("textbox", { name: /^Notes for / });
        await activityNotes.fill("Ask about the community clinic schedule");
        await page.reload();
        await page.getByRole("tab", { name: "My notes", exact: true }).click();
        assert.equal(await activityNotes.inputValue(), "Ask about the community clinic schedule");
        await page.getByText("Notes saved on this device.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Change enrollment", exact: true }).click();
        const change = page.getByRole("dialog", { name: "Change enrollment" });
        await change.getByText(/1 completed activity stays in your learning history/).waitFor();
        await change.getByRole("combobox", { name: "Change" }).selectOption("transfer");
        await change.getByRole("button", { name: "Transfer class", exact: true }).click();
        await change.getByText("Choose a destination class.", { exact: true }).waitFor();
        await change.getByRole("combobox", { name: /Destination class/ }).selectOption("demo-ira-rollovers");
        await change.getByRole("button", { name: "Transfer class", exact: true }).click();
        await page.waitForURL("**/#/personal-learning/classes/demo-ira-rollovers");
        await page.getByRole("heading", { name: "Understanding IRA Rollovers", exact: true, level: 1 }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Understanding IRA Rollovers", exact: true, level: 1 }).waitFor();
        await page.goto(origin + "/#/personal-learning/classes/demo-community");
        await page.getByText("No personal enrollment in this class.", { exact: true }).waitFor();
        await page.goto(origin + "/#/personal-learning/classes/demo-ira-rollovers");
        await page.getByRole("button", { name: "Change enrollment", exact: true }).click();
        await change.getByRole("button", { name: "Withdraw from class", exact: true }).click();
        await page.waitForURL("**/#/learning?section=history");
        await page
          .getByText(/Transferred to Understanding IRA Rollovers · 1 of \d+ activities completed before the change/)
          .waitFor();
        await page.getByText(/^Withdrawn · 0 of \d+ activities completed before the change$/).waitFor();
        await verifySurface("enrollment-history");
        await page.goto(origin + "/#/personal-learning/classes/demo-finance");
        await page.getByRole("heading", { name: "Financial Wellness", exact: true, level: 1 }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Change enrollment", exact: true }).count(), 0);
        // Workshop materials state is honest: nothing promises content that no workflow can share.
        await page.getByRole("tab", { name: "Materials", exact: true }).click();
        await page.getByText("No materials shared", { exact: true }).waitFor();
      },
    },
    {
      name: "ask-integration",
      signedIn: true,
      run: async () => {
        // Ask uses the same fictional state in the panel, full workspace, and registrar.
        await page.goto(origin + "/#/registrar");
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        assert.equal(await page.getByRole("searchbox", { name: "Search conversations" }).count(), 0);
        await page.getByRole("button", { name: "Conversation history", exact: true }).click();
        await page.getByRole("searchbox", { name: "Search conversations" }).waitFor();
        await page.getByRole("button", { name: "Conversation history", exact: true }).click();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("Summarize my workspace.");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByRole("link", { name: "Current workspace reporting", exact: true }).waitFor();
        await page
          .getByRole("textbox", { name: "Message Ask" })
          .fill("Approve the pending application for Morgan Chen.");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByRole("button", { name: "Review action", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm proposed action" })
          .getByRole("button", { name: "Cancel" })
          .click();
        await page.getByRole("button", { name: "Review action", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm proposed action" })
          .getByRole("button", { name: "Confirm action" })
          .click();
        await page.getByText(/Morgan Chen was enrolled in the program/).waitFor();
        await verifySurface("ask-panel");
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("ask-panel-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Add attachments", exact: true }).click();
        await page.getByLabel("Attach files", { exact: true }).setInputFiles({
          name: "example.txt",
          mimeType: "text/plain",
          buffer: Buffer.from("Demo"),
        });
        await page.getByText("1 selected", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Remove example.txt", exact: true }).click();
        await page.getByRole("button", { name: "Add attachments", exact: true }).click();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("Monitor enrollment capacity.");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByRole("button", { name: "Review action", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm proposed action" })
          .getByRole("button", { name: "Confirm action" })
          .click();
        await page.getByRole("button", { name: "Ask options", exact: true }).click();
        await page.getByRole("menuitem", { name: "My activities", exact: true }).click();
        await page.getByText("Pilot enrollment capacity", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Stop monitoring", exact: true }).click();
        await page.getByText(/No active watches/).waitFor();
        await page.getByRole("button", { name: "Back to conversation", exact: true }).click();
        await page.getByRole("button", { name: "Ask options", exact: true }).click();
        await page.getByRole("menuitem", { name: "Ask preferences", exact: true }).click();
        await page.getByRole("textbox", { name: "Saved personal preference" }).fill("Use concise explanations.");
        await page.getByRole("button", { name: "Save preferences", exact: true }).click();
        await page.getByText("Preferences saved", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Discard changes", exact: true }).waitFor();
        await assertHeld(page.getByRole("button", { name: "Discard changes", exact: true }));
        await page.goto(origin + "/#/registrar");
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("What is my saved preference?");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByText(/Your saved Ask preference is: Use concise explanations/).waitFor();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("Prepare a weekly workspace report.");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByRole("button", { name: "Review action", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm proposed action" })
          .getByRole("button", { name: "Confirm action" })
          .click();
        await page.getByRole("button", { name: "Ask options", exact: true }).click();
        await page.getByRole("menuitem", { name: "My activities", exact: true }).click();
        await page.getByRole("button", { name: "Run report now", exact: true }).click();
        await page.getByRole("button", { name: "Back to conversation", exact: true }).click();
        await page.getByText(/Manual weekly report/).waitFor();
        const askOrigin = page.url();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("Draft to preserve");
        await page.getByRole("button", { name: "Open full Ask workspace", exact: true }).click();
        await page.getByRole("heading", { name: "Ask", exact: true, level: 1 }).waitFor();
        assert.equal(page.url(), askOrigin);
        assert.equal(await page.getByRole("textbox", { name: "Message Ask" }).inputValue(), "Draft to preserve");
        const expandedDock = page.locator("[data-support-panel-expanded]");
        await expandedDock.waitFor();
        const dockWidth = await expandedDock.evaluate((element) => ({
          panel: element.getBoundingClientRect().width,
          workspace: element.parentElement.getBoundingClientRect().width,
        }));
        assert.ok(Math.abs(dockWidth.panel - dockWidth.workspace) <= 2, "Expanded Ask fills the workspace");
        await verifySurface("ask-workspace");
        await page.getByRole("button", { name: "Return to docked Ask", exact: true }).click();
        await page.getByRole("heading", { name: "Ask", exact: true, level: 2 }).waitFor();
        assert.equal(await page.getByRole("textbox", { name: "Message Ask" }).inputValue(), "Draft to preserve");
        await page.getByRole("button", { name: "Open full Ask workspace", exact: true }).click();
        await page.getByRole("button", { name: "Close Ask", exact: true }).click();
        assert.equal(page.url(), askOrigin);
        await page.getByRole("textbox", { name: "Message Ask" }).waitFor({ state: "hidden" });
        await page.reload();
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.getByText(/Morgan Chen was enrolled in the program/).waitFor();
        await page.keyboard.press("Escape");
        await page.getByRole("textbox", { name: "Message Ask" }).waitFor({ state: "hidden" });
        await page.goto(origin + "/#/assistant");
        await page.getByRole("heading", { name: "Ask", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.waitForURL(askOrigin);
        await page.goto(origin + "/#/teaching/classes/digital?mode=instructor");
        await page.getByRole("tab", { name: "Roster" }).click();
        await page.getByRole("table", { name: "Roster" }).getByText("Morgan Chen", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.getByRole("heading", { name: "What can I help you with?", exact: true }).waitFor();
        assert.equal(await page.getByText(/Morgan Chen was enrolled in the program/).count(), 0);
        const rosterOrigin = page.url();
        await page.getByRole("button", { name: "Open full Ask workspace", exact: true }).click();
        await page.getByRole("heading", { name: "Ask", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Close Ask", exact: true }).click();
        assert.equal(page.url(), rosterOrigin);
        await page.getByRole("table", { name: "Roster" }).getByText("Morgan Chen", { exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/practice");
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.getByRole("textbox", { name: "Message Ask" }).fill("Create an AI course for older adults.");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByRole("button", { name: "Review action", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm proposed action" })
          .getByRole("button", { name: "Confirm action" })
          .click();
        await page.getByRole("link", { name: "Open curriculum draft", exact: true }).click();
        await page.getByText("Getting comfortable with AI", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Close Ask", exact: true }).click();
        console.log("Ask integration journey passed");
      },
    },
    {
      name: "async-state-transitions",
      signedIn: true,
      run: async () => {
        await page.goto(origin + "/#" + routes.notifications.path);
        await page.getByRole("heading", { name: "Notifications", exact: true }).waitFor();
        const lifecycle = page.getByRole("combobox", { name: "Notification example state" });
        const draft = page.getByRole("textbox", { name: "Unsaved notification draft" });
        const activity = page.getByRole("tabpanel", { name: "Activity" });
        await draft.fill("Keep this unsaved draft");
        await activity.getByText("Instructor message", { exact: true }).waitFor();
        await verifySurface("notifications-async-ready");

        await lifecycle.selectOption("loading");
        await page.getByRole("status", { name: "Loading notifications…" }).waitFor();
        assert.equal(await activity.getByText("Instructor message", { exact: true }).count(), 0);
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");
        await lifecycle.selectOption("ready");
        await activity.getByText("Instructor message", { exact: true }).waitFor();

        for (const [state, label] of [
          ["refreshing", "Refreshing"],
          ["stale", "Previously loaded information"],
          ["offline", "Offline"],
          ["partial", "Some information unavailable"],
        ]) {
          await lifecycle.selectOption(state);
          await activity.getByText(label, { exact: true }).waitFor();
          await activity.getByText("Instructor message", { exact: true }).waitFor();
          assert.equal(await draft.inputValue(), "Keep this unsaved draft");
        }

        await lifecycle.selectOption("error");
        await activity.getByRole("alert").waitFor();
        assert.equal(await activity.getByText("Instructor message", { exact: true }).count(), 0);
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");

        await lifecycle.selectOption("retained-error");
        await activity.getByRole("alert").waitFor();
        await activity.getByText("Instructor message", { exact: true }).waitFor();
        await page.getByRole("tab", { name: "Delivery history" }).click();
        await page.getByRole("tabpanel", { name: "Delivery history" }).waitFor();
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");
        await page.getByRole("tab", { name: "Activity", exact: true }).click();
        const retry = activity.getByRole("button", { name: "Retry", exact: true });
        await retry.focus();
        await page.keyboard.press("Enter");
        await activity.getByText("Refreshing", { exact: true }).waitFor();
        await activity.getByText("Instructor message", { exact: true }).waitFor();
        await activity.getByText("Refreshing", { exact: true }).waitFor({ state: "hidden" });
        assert.equal(await activity.getByRole("alert").count(), 0);
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");

        await lifecycle.selectOption("restricted");
        await activity.getByText("Restricted", { exact: true }).waitFor();
        assert.equal(await activity.getByRole("button", { name: "Retry", exact: true }).count(), 0);
        await lifecycle.selectOption("unavailable");
        await activity.getByText("Unavailable", { exact: true }).waitFor();
        assert.equal(await activity.getByRole("button", { name: "Retry", exact: true }).count(), 0);
        await lifecycle.selectOption("not-loaded");
        await activity.getByText("Nothing loaded yet", { exact: true }).waitFor();
        await activity.getByRole("button", { name: "Load notifications" }).click();
        await page.getByRole("status", { name: "Loading notifications…" }).waitFor();
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");
        await lifecycle.selectOption("empty");
        await activity.getByText("No notifications", { exact: true }).waitFor();
        assert.equal(await draft.inputValue(), "Keep this unsaved draft");
        await lifecycle.selectOption("ready");
        await activity.getByText("Instructor message", { exact: true }).waitFor();
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("notifications-async-ready-mobile");
      },
    },
    {
      name: "learner-dashboard-and-workspace-primitives",
      signedIn: true,
      run: async () => {
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.getByRole("region", { name: "Up next" }).waitFor();
        assert.equal(await page.getByText("No tasks to show.", { exact: true }).count(), 0);
        await page.getByRole("heading", { name: "Awaiting feedback" }).waitFor();
        assert.equal(await page.locator(".can-dashboard-shortcuts").count(), 0);
        await page.getByRole("region", { name: "Your agenda" }).waitFor();
        assert.equal(await page.getByRole("button", { name: /^Tuesday, December 8, 2026/ }).count(), 0);
        await verifySurface("dashboard");
        assert.equal(await page.getByRole("button", { name: "Add favorite", exact: true }).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Demo controls", exact: true }).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Search workspace", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Ask", exact: true }).click();
        await page.getByRole("button", { name: "Ask options", exact: true }).click();
        await page.getByRole("menuitem", { name: "Find in workspace", exact: true }).click();
        await page.getByRole("listbox").waitFor();
        assert.equal(await page.getByRole("listbox").getByRole("group", { name: "Favorites" }).count(), 0);
        await page.keyboard.press("Escape");
        await page.getByRole("button", { name: "Ask options", exact: true }).click();
        await page.getByRole("menuitem", { name: "Help & learning", exact: true }).click();
        await page.getByRole("searchbox", { name: "Search help", exact: true }).waitFor();
        await page.getByRole("button", { name: "Back to conversation", exact: true }).click();
        await page.getByRole("button", { name: "Close Ask", exact: true }).click();
        await page.keyboard.press("Control+k");
        await page.getByRole("combobox", { name: /search/i }).fill("My classes");
        await page
          .getByRole("option", { name: /My Learning/ })
          .first()
          .waitFor();
        await page.keyboard.press("Enter");
        await page.getByRole("heading", { name: "My Learning", exact: true }).waitFor();
        await page.getByRole("button", { name: "Focus mode", exact: true }).click();
        assert.equal(await page.locator("[data-product-shell] > aside").count(), 0);
        await page.getByRole("button", { name: "Exit focus mode", exact: true }).click();
        await page.getByRole("link", { name: "Home", exact: true }).click();
        assert.equal(await page.getByRole("button", { name: "Remove favorite", exact: true }).count(), 0);
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.locator(".can-dashboard-grid").waitFor();
        // Real viewport and allocated-content checks for the shared workspace primitives.
        for (const width of [390, 768, 1366, 1920, 2560, 3440, 3840]) {
          await page.setViewportSize({ width, height: 1080 });
          const geometry = await page.evaluate(() => {
            const frame = document.querySelector(".can-page-frame");
            const main = document.querySelector("main");
            const grid = document.querySelector(".can-dashboard-grid");
            const rail = grid?.querySelector(":scope > [data-dashboard-rail]");
            const primary = grid?.querySelector(":scope > [data-dashboard-primary]");
            if (!frame || !main || !grid || !rail || !primary) throw new Error("Dashboard geometry missing");
            const f = frame.getBoundingClientRect();
            const m = main.getBoundingClientRect();
            const r = rail?.getBoundingClientRect();
            const p = primary.getBoundingClientRect();
            const style = getComputedStyle(main);
            return {
              overflow: document.documentElement.scrollWidth > window.innerWidth,
              frame: f.width,
              available: m.width - parseFloat(style.paddingLeft) - parseFloat(style.paddingRight),
              hasRail: !!rail,
              railDocked: r ? Math.abs(r.top - p.top) < 2 && r.left >= p.right : true,
              rootFont: parseFloat(getComputedStyle(document.documentElement).fontSize),
              start: f.left - m.left,
              end: m.right - f.right,
            };
          });
          assert.ok(!geometry.overflow, `Dashboard overflow at ${width}px`);
          assert.ok(
            Math.abs(geometry.frame - Math.min(geometry.available, 128 * geometry.rootFont)) < 2,
            `Dashboard failed to use its allocated workspace at ${width}px`,
          );
          assert.ok(Math.abs(geometry.start - geometry.end) < 2, `Asymmetric dashboard gutters at ${width}px`);
          assert.equal(
            geometry.railDocked,
            !geometry.hasRail || geometry.frame >= 56 * geometry.rootFont,
            `Dashboard rail docking at ${width}px: ${JSON.stringify(geometry)}`,
          );
          if ([1920, 2560, 3440].includes(width)) await verifySurface(`dashboard-${width}`);
        }
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Notification inbox, 3 unread" }).click();
        const tray = page.getByRole("dialog", { name: "Notifications" });
        await tray.getByRole("button", { name: "Actions: Next class session" }).click();
        await tray.getByRole("menuitem", { name: "Mark as read", exact: true }).click();
        await tray.getByText("2 unread updates").waitFor();
        await verifySurface("notification-tray");
        await tray.getByRole("link", { name: "View all notifications" }).click();
        await page.getByRole("heading", { name: "Notifications", exact: true }).waitFor();
        await tray.waitFor({ state: "hidden" });
        await page.getByRole("main").getByText("2 unread updates").waitFor();
        await page.getByRole("main").getByRole("button", { name: "Actions: Instructor message" }).click();
        await page.getByRole("main").getByRole("menuitem", { name: "Dismiss", exact: true }).click();
        await page.reload();
        await page.getByRole("main").getByText("1 unread update", { exact: true }).waitFor();
        await page.getByRole("main").getByText("Archived & snoozed", { exact: true }).click();
        await page.getByRole("main").getByText("Dismissed", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Notification inbox, 1 unread" }).click();
        await tray.waitFor();
        assert.equal(await tray.getByText("Instructor message", { exact: true }).count(), 0);
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("notification-tray-mobile");
        const headerHeight = await page
          .getByRole("banner", { name: "Product top bar" })
          .evaluate((element) => element.getBoundingClientRect().height);
        assert.ok(headerHeight < 160, "Mobile product header must not wrap context into vertical text");
        await tray.getByRole("button", { name: "Close", exact: true }).click();
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("main").getByText("All updates", { exact: true }).click();
        await page.getByRole("main").getByRole("button", { name: "Actions: Reflection result available" }).click();
        await page.getByRole("main").getByRole("menuitem", { name: "Remind me in 1 hour" }).click();
        await page.getByRole("button", { name: "Notification inbox", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("main").getByText("Archived & snoozed", { exact: true }).click();
        await page.getByRole("main").getByText("Snoozed", { exact: true }).waitFor();
        await page.getByRole("main").getByRole("button", { name: "Actions: Reflection result available" }).click();
        await page.getByRole("main").getByRole("menuitem", { name: "Show now" }).click();
        await page.getByRole("button", { name: "Notification inbox, 1 unread" }).waitFor();
        await page.getByRole("link", { name: "Home", exact: true }).click();
        await page.getByRole("button", { name: "Account menu" }).click();
        assert.equal(await page.getByRole("menuitem", { name: "Appearance", exact: true }).count(), 0);
        assert.equal(await page.getByRole("menuitem", { name: "Language & region", exact: true }).count(), 0);
        await page.getByRole("menuitem", { name: "Settings" }).click();
        await page.getByRole("heading", { name: "Settings", exact: true }).waitFor();
        assert.equal(await page.locator("[data-product-shell] aside").count(), 0);
        await page.waitForFunction(() => window.scrollY === 0);
        assert.equal(await page.getByRole("region", { name: "Account identity" }).count(), 0);
        assert.equal(await page.getByRole("heading", { name: "Your preferences", exact: true }).count(), 0);
        await verifySurface("account-overview");
        const settingsNav = page.getByRole("navigation", { name: "Settings categories" });
        const settingsColumns = settingsNav.locator("[data-account-settings-column]");
        assert.equal(await settingsColumns.count(), 2);
        const searchBounds = await page.getByRole("searchbox", { name: "Find a setting" }).boundingBox();
        const firstColumnBounds = await settingsColumns.first().boundingBox();
        assert.ok(
          searchBounds && firstColumnBounds && firstColumnBounds.y - searchBounds.y - searchBounds.height <= 32,
        );
        const desktopColumns = await settingsColumns.evaluateAll((columns) =>
          columns.map((column) => ({
            x: column.getBoundingClientRect().x,
            gaps: Array.from(column.children)
              .slice(1)
              .map(
                (card) => card.getBoundingClientRect().top - card.previousElementSibling.getBoundingClientRect().bottom,
              ),
          })),
        );
        assert.ok(desktopColumns[1].x > desktopColumns[0].x, "Settings groups use two independent desktop columns");
        assert.ok(
          desktopColumns.flatMap((column) => column.gaps).every((gap) => gap >= 0 && gap <= 32),
          "Settings cards have consistent spacing without row-height gaps",
        );
        await page.setViewportSize({ width: 320, height: 900 });
        const mobileColumns = await settingsColumns.evaluateAll((columns) =>
          columns.map((column) => ({
            x: column.getBoundingClientRect().x,
            top: column.getBoundingClientRect().top,
            bottom: column.getBoundingClientRect().bottom,
          })),
        );
        assert.ok(Math.abs(mobileColumns[1].x - mobileColumns[0].x) < 1);
        assert.ok(mobileColumns[1].top >= mobileColumns[0].bottom);
        await page.setViewportSize({ width: 1440, height: 900 });
        await settingsNav.getByRole("link", { name: /^Appearance/ }).waitFor();
        await settingsNav.getByRole("link", { name: /^Language & region/ }).waitFor();
        await page.getByRole("searchbox", { name: "Find a setting" }).fill("time zone");
        await settingsNav.getByRole("link", { name: /^Language & region/ }).waitFor();
        assert.equal(await settingsNav.getByRole("link", { name: /^Appearance/ }).count(), 0);
        await page.getByRole("searchbox", { name: "Find a setting" }).fill("");
        await page.getByRole("link", { name: /^Personal information/ }).click();
        await settingsNav
          .getByRole("link", { name: "Personal information" })
          .and(page.locator('[aria-current="page"]'))
          .waitFor();
        assert.equal(
          await settingsNav.getByRole("link", { name: "Personal information" }).getAttribute("aria-current"),
          "page",
        );
        await page.getByLabel("Preferred name").fill("Alex");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("button", { name: "Stay on this page" }).click();
        assert.equal(await page.getByLabel("Preferred name").inputValue(), "Alex");
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.getByText("Preferences saved", { exact: true }).waitFor();
        await page.reload();
        assert.equal(await page.getByLabel("Preferred name").inputValue(), "Alex");
        await verifySurface("account-personal-information");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^Appearance/ }).click();
        await page.getByRole("combobox", { name: "Workspace width" }).selectOption("Full width");
        await page.getByRole("combobox", { name: "Navigation" }).selectOption("Icons only");
        await page.getByRole("radio", { name: "Comfortable", exact: true }).check();
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.reload();
        await page.getByRole("combobox", { name: "Workspace width" }).waitFor();
        assert.equal(await page.locator("html").getAttribute("data-workspace-width"), "full");
        assert.equal(await page.locator("html").getAttribute("data-density"), "comfortable");
        assert.equal(await page.getByRole("combobox", { name: "Navigation" }).inputValue(), "Icons only");
        await verifySurface("account-appearance-layout");
        await page.getByRole("button", { name: "Restore defaults" }).click();
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.reload();
        await page.getByRole("combobox", { name: "Workspace width" }).waitFor();
        assert.equal(await page.locator("html").getAttribute("data-workspace-width"), "adaptive");
        assert.equal(await page.locator("html").getAttribute("data-density"), "standard");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^Notifications/ }).click();
        await page.getByRole("heading", { name: "Notifications", exact: true }).waitFor();
        await page.getByRole("checkbox", { name: "Announcements — Email" }).check();
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.reload();
        assert.equal(await page.getByRole("checkbox", { name: "Announcements — Email" }).isChecked(), true);
        await verifySurface("account-notification-preferences");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^Accessibility/ }).click();
        await page.getByRole("combobox", { name: "Motion preference" }).selectOption("Prefer reduced motion");
        await page.getByRole("button", { name: "Save preferences" }).click();
        await page.reload();
        assert.equal(
          await page.getByRole("combobox", { name: "Motion preference" }).inputValue(),
          "Prefer reduced motion",
        );
        assert.equal(await page.locator("html").getAttribute("data-motion"), "reduce");
        await verifySurface("account-accessibility");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^Connected apps/ }).click();
        await page.getByRole("button", { name: "Connect", exact: true }).first().click();
        await page.getByRole("dialog", { name: "Connect Google" }).getByRole("button", { name: "Confirm" }).click();
        await page.reload();
        assert.equal(await page.getByRole("button", { name: "Disconnect", exact: true }).count(), 1);
        await verifySurface("account-connected-apps");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^Sign-in & security/ }).click();
        await page.getByRole("button", { name: "Set up Passkey" }).click();
        await page.getByRole("dialog", { name: "Set up Passkey" }).getByRole("button", { name: "Confirm" }).click();
        await page.reload();
        await page.getByRole("button", { name: "Remove Passkey" }).waitFor();
        await verifySurface("account-security");
        await page.getByRole("link", { name: "Settings", exact: true }).click();
        await page.getByRole("link", { name: /^My profile/ }).click();
        await page.getByRole("heading", { name: "Alex", exact: true }).waitFor();
        await verifySurface("account-profile");
        await page.getByRole("link", { name: "Return to workspace", exact: true }).click();
        await page
          .getByRole("navigation", { name: "Primary navigation" })
          .getByRole("link", { name: "My Learning", exact: true })
          .click();
        await page.getByRole("heading", { name: "My Learning", exact: true }).waitFor();
        await verifySurface("my-learning");
        await page.getByRole("button", { name: "Open class AI & Digital Skills" }).click();
        await page.waitForURL("**/#/learning/classes/digital**");
        await page.getByRole("heading", { name: "AI & Digital Skills", exact: true, level: 1 }).waitFor();
        await verifySurface("class");
        assert.equal(await page.getByRole("main").getByRole("tablist").count(), 1);
        await page.getByRole("button", { name: "Open recording" }).click();
        const player = page.locator("main video");
        await player.waitFor();
        await player.evaluate((video) => {
          const play = video.play.bind(video);
          Object.defineProperty(video, "play", {
            configurable: true,
            value: () => {
              video.dataset.checkpointResume = "called";
              return play();
            },
          });
          video.currentTime = 0.5;
          video.dispatchEvent(new Event("timeupdate", { bubbles: true }));
        });
        const recordingCheck = page.getByRole("region", { name: "Recording knowledge check", exact: true });
        await recordingCheck.waitFor();
        assert.equal(await player.evaluate((video) => video.paused), true);
        await recordingCheck
          .getByRole("radio", { name: "Summarize these three points for a beginner in five sentences" })
          .click();
        await recordingCheck.getByRole("button", { name: "Review submission" }).click();
        await recordingCheck.getByRole("button", { name: "Submit responses" }).click();
        await recordingCheck.getByText(/A specific goal, audience and output format/).waitFor();
        await recordingCheck.getByRole("button", { name: "Resume playback" }).click();
        await recordingCheck.waitFor({ state: "detached" });
        assert.equal(await player.evaluate((video) => video.dataset.checkpointResume), "called");
        await page.getByRole("tab", { name: "My notes" }).click();
        await player.waitFor();
        await page.getByRole("tab", { name: "Overview" }).click();
        await page.getByRole("button", { name: "Focus mode", exact: true }).click();
        await player.waitFor();
        await page.setViewportSize({ width: 1280, height: 640 });
        await page.evaluate(() => window.scrollTo(0, 0));
        const originalVideo = await player.elementHandle();
        const anchor = page.locator("[data-recording-anchor]");
        await anchor.evaluate((element) => {
          const rect = element.getBoundingClientRect();
          const header = document.querySelector("[data-product-context]")?.closest("header");
          const top = header ? header.getBoundingClientRect().bottom : 0;
          window.scrollBy(0, rect.top + rect.height * 0.55 - top);
        });
        const miniPlayer = page.locator('[data-mini-player="true"]');
        await miniPlayer.waitFor();
        assert.equal(
          await miniPlayer.locator("video").evaluate((video, original) => video === original, originalVideo),
          true,
        );
        assert.ok(await anchor.evaluate((element) => element.getBoundingClientRect().bottom > 0));
        await page.evaluate(() => window.scrollTo(0, 0));
        await miniPlayer.waitFor({ state: "detached" });
        assert.equal(await player.evaluate((video, original) => video === original, originalVideo), true);
        await originalVideo.dispose();
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Exit focus mode", exact: true }).click();
        assert.equal(await page.getByRole("button", { name: "Live classroom", exact: true }).count(), 0);
        await page.getByRole("link", { name: "Join virtual meeting" }).click();
        await page.getByRole("heading", { name: "Virtual class session", exact: true }).waitFor();
        await page.getByRole("button", { name: "Unmute microphone", exact: true }).click();
        await page.getByRole("button", { name: "Mute microphone", exact: true }).waitFor();
        await page.getByRole("button", { name: "Join meeting", exact: true }).click();
        await page.getByText("Speaker", { exact: true }).click();
        await page.getByRole("radio", { name: "Speaker", checked: true }).waitFor();
        await page.getByText("Gallery", { exact: true }).click();
        await page.getByRole("radio", { name: "Gallery", checked: true }).waitFor();
        await page.getByRole("button", { name: "Raise hand", exact: true }).click();
        await page.getByText("Hand raised", { exact: true }).waitFor();
        const classChat = page.getByRole("complementary", { name: "Classroom tools" });
        await classChat.getByRole("region", { name: "Class chat", exact: true }).waitFor();
        await classChat.getByRole("textbox", { name: /^Message(?:\s|$)/ }).fill("Meeting practice question");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByText("Meeting practice question", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Share screen", exact: true }).click();
        await page.getByText("Shared content preview placeholder. No screen is being captured.").waitFor();
        await page.getByRole("button", { name: "Stop sharing", exact: true }).click();
        assert.equal(await page.getByRole("button", { name: "End meeting", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Classroom Connect", exact: true }).click();
        await page.getByRole("heading", { name: "Classroom Connect", exact: true }).waitFor();
        await page.getByRole("button", { name: "Classroom Connect", exact: true }).click();
        await page.getByRole("button", { name: "Lower hand", exact: true }).waitFor();
        await verifySurface("virtual-meeting");
        await page.getByRole("button", { name: "Leave meeting", exact: true }).click();
        await page.getByRole("button", { name: "Back to workspace", exact: true }).click();
        await page.getByRole("button", { name: "Mark activity complete" }).click();
        assert.equal(
          await page.getByRole("progressbar", { name: "Class progress" }).getAttribute("aria-valuenow"),
          "2",
        );
        await page.getByRole("tab", { name: "My notes" }).click();
        await page.getByRole("textbox", { name: "Session notes" }).fill("Check the original source.");
        await page.getByText("Notes saved.").waitFor();
        assert.ok(page.url().includes("lesson=practice&tab=notes"));
        await page.reload();
        await page.getByRole("textbox", { name: "Session notes" }).waitFor();
        assert.equal(
          await page.getByRole("textbox", { name: "Session notes" }).inputValue(),
          "Check the original source.",
        );
        await page.keyboard.press("Control+k");
        await page.getByRole("combobox", { name: /search/i }).fill("Fact checking");
        await page
          .getByRole("option", { name: /Fact checking/ })
          .first()
          .click();
        await page.waitForURL("**/#/learning/assignments/a2");
        await page.getByRole("main").getByRole("heading", { level: 1, name: "Fact checking", exact: true }).waitFor();
        assert.equal(await page.getByRole("textbox", { name: "Search work" }).count(), 0);
        const sourcePreview = page.getByRole("button", { name: /Source evaluation checklist/ });
        await sourcePreview.click();
        const reader = page.getByRole("region", { name: "Source preview", exact: true });
        await reader
          .getByText(
            "Identify the publisher, check the date, and compare supporting evidence before sharing information.",
            { exact: true },
          )
          .waitFor();
        assert.equal(await sourcePreview.getAttribute("aria-pressed"), "true");
        assert.ok(page.url().endsWith("/learning/assignments/a2"));
        await verifySurface("assignment-source-preview");
        const sourceLink = reader.getByRole("link", { name: "Open Introduction to AI resources" });
        assert.equal(await sourceLink.getAttribute("href"), "#/learning/classes/digital?lesson=intro&tab=resources");
        await sourceLink.click();
        await page.waitForURL("**/#/learning/classes/digital?lesson=intro&tab=resources");
        // The hash changes before the assignment unmounts; its reader repeats this title.
        await reader.waitFor({ state: "detached" });
        await page.getByText("Source evaluation checklist", { exact: true }).waitFor();
        await page.goto(origin + "/#/learning/assignments/a1");
        await page
          .getByRole("region", { name: "Released result", exact: true })
          .getByText("18 / 20", { exact: true })
          .waitFor();
        await verifySurface("assignment-graded");
        await page.goto(origin + "/#/learning/assignments/a3");
        const responseEditor = page.getByRole("textbox", { name: "Your response" });
        await responseEditor.fill("My source comparison draft.");
        // Formatting is stored with the private draft and survives a reload.
        await page.keyboard.press("Control+a");
        await page.getByRole("toolbar", { name: "Text formatting" }).getByRole("button", { name: "Bold" }).click();
        await page.getByText("All changes saved", { exact: true }).waitFor();
        await page.reload();
        await responseEditor.locator("strong").getByText("My source comparison draft.", { exact: true }).waitFor();
        // Typing at the end of a long response stays above the pinned action bar.
        await responseEditor.click();
        await page.keyboard.press("Control+End");
        for (let line = 0; line < 25; line++) {
          await page.keyboard.press("Enter");
          await page.keyboard.type("Evidence " + line);
        }
        const typing = await page.evaluate(() => {
          const anchor = document.getSelection().anchorNode;
          const line = anchor instanceof Element ? anchor : anchor.parentElement;
          return {
            line: line.getBoundingClientRect().bottom,
            bar: document.querySelector("[data-pinned-actions]").getBoundingClientRect().top,
          };
        });
        assert.ok(typing.line <= typing.bar, "The pinned actions hide the line being typed: " + JSON.stringify(typing));
        await responseEditor.fill("My source comparison draft.");
        const overview = page.getByRole("button", { name: /^Assignment overview/ });
        assert.equal(await overview.getAttribute("aria-expanded"), "true");
        await overview.click();
        await page.reload();
        assert.equal(await overview.getAttribute("aria-expanded"), "false");
        await verifySurface("assignment-overview-collapsed");
        await overview.click();
        await page.getByRole("button", { name: "View full rubric" }).click();
        const rubricDialog = page.getByRole("dialog", { name: /Grading rubric/ });
        await rubricDialog.getByText("Explains the conclusion clearly.", { exact: true }).waitFor();
        await rubricDialog.getByRole("button", { name: /^Close/ }).click();
        await page.getByRole("button", { name: "Get help" }).click();
        await page
          .getByRole("dialog", { name: "Get help" })
          .getByRole("link", { name: "Message your instructor" })
          .waitFor();
        await page.keyboard.press("Escape");
        assert.equal(
          await page.getByRole("link", { name: "Due Dec 14, 5:00 PM PT" }).getAttribute("href"),
          "#/calendar?date=2026-12-14&event=due-a3",
        );
        const focusMode = page.getByRole("button", { name: "Focus mode", exact: true });
        await focusMode.click();
        assert.equal(await focusMode.getAttribute("aria-pressed"), "true");
        assert.equal(await page.getByRole("link", { name: "My Learning", exact: true }).count(), 0);
        await focusMode.click();
        await page.getByRole("button", { name: /Practical AI reflection guide/ }).click();
        assert.equal(await responseEditor.innerText(), "My source comparison draft.");
        await page.getByRole("button", { name: "Close source preview" }).click();
        await page.getByRole("button", { name: /Practical AI reflection guide/ }).waitFor();
        assert.ok(
          await page
            .getByRole("button", { name: /Practical AI reflection guide/ })
            .evaluate((node) => node === document.activeElement),
          "Closing the source reader restores focus to its reference",
        );
        const rail = page.getByRole("complementary", { name: "Assignment resources and rubric" });
        const desktop = await responseEditor.boundingBox();
        const railBox = await rail.boundingBox();
        assert.ok(
          desktop && railBox && desktop.x + desktop.width <= railBox.x + 1,
          "Source rail must sit alongside the editor",
        );
        await verifySurface("assignment-in-progress");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("assignment-in-progress-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.keyboard.press("Control+k");
        await page.getByRole("combobox", { name: /search/i }).fill("Working with AI notes");
        await page
          .getByRole("option", { name: /Working with AI notes/ })
          .first()
          .click();
        await page.getByRole("textbox", { name: "Session notes" }).waitFor();
        assert.equal(
          await page.getByRole("textbox", { name: "Session notes" }).inputValue(),
          "Check the original source.",
        );
        await verifySurface("class-notes");
        await page.keyboard.press("Control+k");
        await page.getByRole("combobox", { name: /search/i }).fill("Open Class assignments");
        await page.getByRole("option", { name: /Open Class assignments/ }).click();
        await page.waitForURL("**/#/learning/classes/digital?lesson=practice&tab=assignments");
        await page.getByRole("link", { name: "Fact checking", exact: true }).click();
        await page.waitForURL("**/#/learning/assignments/a2?fromLesson=practice");
        await page.reload();
        await page.getByRole("link", { name: "Back to Class assignments", exact: true }).click();
        await page.waitForURL("**/#/learning/classes/digital?lesson=practice&tab=assignments");
        await page.getByRole("tab", { name: "Discussions", exact: true }).click();
        assert.equal(await page.getByRole("main").getByRole("tablist").count(), 1);
        const topic = page.getByRole("button", { name: "Evaluating AI-generated information", exact: true });
        await topic.click();
        await page.getByRole("region", { name: "Discussion responses" }).waitFor();
        await page
          .getByRole("textbox", { name: /^Message(?:\s|$)/ })
          .fill("Compare the original evidence with another source.");
        await page.getByRole("button", { name: "Post reply", exact: true }).click();
        await page.getByText("Compare the original evidence with another source.", { exact: true }).waitFor();
        assert.equal(await topic.getAttribute("aria-expanded"), "true");
        assert.ok(page.url().includes("lesson=practice&tab=discussions"));
        await page.reload();
        await topic.click();
        await page.getByText("Compare the original evidence with another source.", { exact: true }).waitFor();
        await page.getByText("Share a strategy for checking an AI-generated claim.", { exact: false }).waitFor();
        const classroomUrl = page.url();
        const messageTeacher = page.getByRole("button", { name: "Message Jordan Williams", exact: true });
        await messageTeacher.click();
        const teacherPanel = page.getByRole("region", { name: "Message Jordan Williams", exact: true });
        await teacherPanel.waitFor();
        assert.equal(page.url(), classroomUrl);
        await teacherPanel.getByRole("textbox", { name: "Message" }).fill("Question about the practice activity.");
        await teacherPanel.getByRole("button", { name: "Close instructor messages" }).click();
        await messageTeacher.click();
        assert.equal(
          await teacherPanel.getByRole("textbox", { name: "Message" }).inputValue(),
          "Question about the practice activity.",
        );
        await teacherPanel.getByRole("textbox", { name: "Message" }).fill("");
        await teacherPanel.getByRole("button", { name: "Close instructor messages" }).click();
        assert.equal(page.url(), classroomUrl);
        await page.getByRole("tab", { name: "Assessments", exact: true }).click();
        await page.getByRole("region", { name: "Practice knowledge check" }).waitFor();
        await page
          .getByRole("radio", { name: "Summarize these three points for a beginner in five sentences" })
          .click();
        await page.getByRole("button", { name: "Review answer" }).click();
        await page.getByRole("button", { name: "Check answer" }).click();
        await page.getByText("Correct.", { exact: false }).waitFor();
        await page.getByText("No graded assessments are available to you yet.").waitFor();
        await page.getByRole("tab", { name: "Resources", exact: true }).click();
        await page.getByRole("heading", { name: "Prompt writing worksheet", exact: true }).waitFor();
        await page.getByRole("link", { name: "Home", exact: true }).click();
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page
          .getByRole("region", { name: "Your progress" })
          .getByText(/^2 of \d+ activities completed$/)
          .waitFor();
      },
    },
    {
      name: "staff-dashboards-and-records",
      signedIn: true,
      run: async () => {
        await page
          .getByRole("region", { name: "Your progress" })
          .getByText(/^1 of \d+ activities completed$/)
          .waitFor();
        await page.goto(origin + "/#/teaching");
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.getByRole("heading", { name: "Teaching work queue", exact: true }).waitFor();
        assert.equal(await page.locator(".can-dashboard-shortcuts").count(), 0);
        await verifySurface("instructor-dashboard");
        await page.goto(origin + "/#/teaching/portfolio");
        await page.getByRole("heading", { name: "My Teaching", exact: true }).waitFor();
        await page
          .getByRole("link", { name: /Secondary Academy/ })
          .first()
          .click();
        await page.getByRole("link", { name: "Open Secondary Academy gradebook" }).waitFor();
        await page.getByLabel("Switch class").selectOption("digital");
        await page.getByRole("heading", { name: "AI & Digital Skills", exact: true, level: 1 }).waitFor();
        await page.goto(origin + "/#/teaching/work");
        await page.getByRole("heading", { name: "Teaching work queue", exact: true }).waitFor();
        await page.getByRole("link", { name: /Record session attendance/ }).click();
        await page.getByRole("tab", { name: "Attendance", selected: true }).waitFor();
        await page.goto(origin + "/#/teaching");
        await page.getByRole("button", { name: "Open class" }).click();
        await page.getByRole("tab", { name: "Attendance" }).click();
        await page.getByRole("group", { name: "Alex Morgan — Dec 7" }).getByRole("radio", { name: "Present" }).check();
        await page.getByRole("button", { name: "Save attendance" }).click();
        await page.getByRole("tabpanel", { name: "Attendance" }).getByText("Attendance saved.").waitFor();
        await verifySurface("instructor-attendance");
        // Saved through the shared Class attendance command; it persists in the pilot Class records.
        await page.reload();
        await page.getByRole("tab", { name: "Attendance" }).click();
        assert.equal(
          await page
            .getByRole("group", { name: "Alex Morgan — Dec 7" })
            .getByRole("radio", { name: "Present" })
            .isChecked(),
          true,
        );
        await page.getByRole("tab", { name: "Gradebook" }).click();
        // Unsubmitted work is not recorded (not a draft score); a zero remains a recorded value.
        const gradebook = page.getByRole("tabpanel", { name: "Gradebook" });
        assert.equal(await gradebook.getByText("Not recorded", { exact: true }).count(), 4);
        assert.equal(await gradebook.getByText("Draft", { exact: true }).count(), 0);
        await verifySurface("instructor-gradebook");
        await page.getByRole("tab", { name: "Submission review", exact: true }).click();
        await page.getByRole("table", { name: "Submissions", exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/assignments/a2?learner=sam");
        assert.equal(await page.getByLabel("Review learner").inputValue(), "sam");
        await page.getByRole("button", { name: "Release grade", exact: true }).click();
        await page.getByRole("button", { name: "Previous learner", exact: true }).click();
        assert.equal(await page.getByLabel("Review learner").inputValue(), "jordan");
        await page.getByRole("button", { name: "Release grade", exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/classes/digital?mode=instructor&tab=submissions");
        await page.getByRole("tab", { name: "Submission review", selected: true }).waitFor();
        await verifySurface("instructor-submissions");
        await page.goto(origin + "/#/family");
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.getByRole("heading", { name: "Supporting your learner" }).waitFor();
        const familyRegion = page.getByRole("region", { name: "Your students" });
        const familyCard = familyRegion.getByRole("link", { name: /Alex Morgan/ });
        await familyCard.getByText("Sessions attended: 3 of 3", { exact: true }).waitFor();
        await familyRegion.getByRole("link", { name: /Jordan Lee/ }).waitFor();
        await familyCard.click();
        await page.getByRole("heading", { name: "Alex Morgan", exact: true, level: 1 }).waitFor();
        await page.locator('[data-record-presentation="profile"]').waitFor();
        assert.equal(await page.getByRole("heading", { name: "Learning overview", exact: true }).count(), 0);
        await page
          .getByRole("region", { name: "Student records" })
          .getByRole("link", { name: /Attendance/ })
          .waitFor();
        await page.getByRole("button", { name: "Back to My Family" }).click();
        await page.getByRole("heading", { name: "My Family", exact: true, level: 1 }).waitFor();
        await familyCard.waitFor();
        await familyRegion.getByRole("link", { name: /Jordan Lee/ }).click();
        await page.getByRole("heading", { name: "Jordan Lee", exact: true, level: 1 }).waitFor();
        await page.getByRole("region", { name: "Attendance records" }).waitFor();
        const jordanResults = page.getByRole("region", { name: "Released assignment results" });
        await jordanResults.getByText("Source evaluation", { exact: true }).waitFor();
        await jordanResults.getByText("17 / 20 points", { exact: true }).waitFor();
        assert.equal(await jordanResults.getByRole("link").count(), 0);
        await page.getByRole("region", { name: "Student intelligence" }).waitFor();
        await verifySurface("guardian-student-profile");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("guardian-student-profile-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        assert.equal(await page.getByRole("region", { name: "Student records" }).count(), 0);
        await page.reload();
        await page.getByRole("heading", { name: "Jordan Lee", exact: true, level: 1 }).waitFor();
        await page.goto(origin + "/#/family/learners?learner=unauthorized");
        await page.getByText("This student is not available in your family workspace.").waitFor();
        // Guardian participation permission gates the minor learner's study group membership.
        const asPersona = async (persona, path) => {
          await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), persona);
          await page.goto(origin + "/#" + path);
          await page.reload();
        };
        const groupHeader = page.locator("[data-record-presentation=profile]").first();
        await asPersona("dashboard", "/learning/study-groups/digital");
        await groupHeader.getByText("Guardian permission required", { exact: true }).waitFor();
        await page.getByText(/A guardian must allow participation/).waitFor();
        assert.equal(await groupHeader.getByRole("tab").count(), 0);
        await page.goto(origin + "/#/study-groups");
        await page
          .getByRole("row", { name: /Digital skills study circle/ })
          .getByText("Guardian permission required", { exact: true })
          .waitFor();
        await asPersona("family", "/family/study-groups");
        await page.getByRole("button", { name: "Grant permission", exact: true }).click();
        await page.getByText("Allowed", { exact: true }).waitFor();
        await asPersona("dashboard", "/learning/study-groups/digital");
        await groupHeader.getByText("Active member", { exact: true }).waitFor();
        await groupHeader.getByRole("tab", { name: "Sessions" }).waitFor();
        assert.equal(await page.getByText(/A guardian must allow participation/).count(), 0);
        await page.goto(origin + "/#/study-groups");
        await page
          .getByRole("row", { name: /Digital skills study circle/ })
          .getByText("Member", { exact: true })
          .waitFor();
        await asPersona("family", "/family/study-groups");
        await page.getByRole("button", { name: "Withdraw permission", exact: true }).click();
        await page.getByText("Not granted", { exact: true }).waitFor();
        await asPersona("dashboard", "/learning/study-groups/digital");
        await groupHeader.getByText("Guardian permission required", { exact: true }).waitFor();
        // Field trip approval opens a guardian decision; the staff record reflects it.
        await asPersona("family", "/family/field-trips");
        await page.getByText("No field trip invitations", { exact: true }).waitFor();
        await asPersona("siteHome", "/operations/field-trips");
        await page.getByText("Not requested", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Approve proposed trip", exact: true }).click();
        await page.getByText("Awaiting guardian · Alex Morgan", { exact: true }).waitFor();
        await asPersona("family", "/family");
        await page.getByRole("link", { name: /Field trips/ }).click();
        await page.getByRole("heading", { name: "Field trip permissions", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Sign permission", exact: true }).click();
        await page.getByText(/^Permission recorded\./).waitFor();
        await page.reload();
        await page.getByText("Permission signed", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Withdraw permission before boarding", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Decline field trip participation" })
          .getByRole("button", { name: "Decline participation", exact: true })
          .click();
        await page.getByText(/^Permission declined\./).waitFor();
        await asPersona("siteHome", "/operations/field-trips");
        await page.getByText("Declined · Alex Morgan is not authorized to board", { exact: true }).waitFor();
        await asPersona("family", "/family");
        await familyCard.waitFor();
        assert.equal(await page.locator(".can-dashboard-shortcuts").count(), 0);
        await verifySurface("guardian-dashboard");
        await page.goto(origin + "/#/facilitation");
        await page.getByRole("heading", { name: "Your facilitation day" }).waitFor();
        await page.getByRole("button", { name: "Open room", exact: true }).click();
        await page.getByRole("heading", { name: "Live Room", exact: true }).waitFor();
        await page.getByRole("button", { name: "Open room", exact: true }).click();
        for (const label of [
          "Room and safety checked",
          "Equipment and connectivity ready",
          "Learning materials available",
        ]) {
          const check = page.getByRole("checkbox", { name: label });
          await check.check();
          assert.equal(await check.isChecked(), true);
        }
        const presenceGroup = page.getByRole("group", { name: "Alex Morgan — room presence" });
        await presenceGroup.getByRole("button", { name: "Mark here" }).click();
        await assertHeld(presenceGroup.getByRole("button", { name: "Mark here" }));
        await page.getByRole("button", { name: "Classes", exact: true }).click();
        await page.getByRole("heading", { name: "Algebra II", exact: true }).waitFor();
        await page.getByRole("heading", { name: "Biology", exact: true }).waitFor();
        await page.getByRole("button", { name: "Resources", exact: true }).click();
        await page.getByText("• Virtual lab instructions", { exact: true }).waitFor();
        await page.reload();
        await assertHeld(presenceGroup.getByRole("button", { name: "Mark here" }));
        await assertHeld(page.getByRole("button", { name: "Close room" }));
        await verifySurface("facilitator-class");
        await page.goto(origin + "/#/");
        await page.getByRole("link", { name: "Request room assistance" }).click();
        const assistanceTopic = page.getByRole("combobox", { name: "Assistance topic" });
        await assistanceTopic.selectOption("Finding materials");
        assert.equal(await assistanceTopic.inputValue(), "Finding materials");
        await page.getByRole("button", { name: "Send room request" }).click();
        await page.goto(origin + "/#/facilitation/room?assignment=morning-lab");
        await page.getByRole("button", { name: "Attention", exact: true }).click();
        await page.getByRole("button", { name: "Acknowledge", exact: true }).click();
        await page.getByRole("button", { name: "Start assisting" }).click();
        await page.getByRole("button", { name: "Resolve request" }).click();
        await page.getByRole("button", { name: "Safety & handoff", exact: true }).click();
        await page.getByRole("button", { name: "Request handoff" }).click();
        await page.getByRole("button", { name: "Accept as David Roberts" }).click();
        await page.getByRole("button", { name: "Learners", exact: true }).click();
        await presenceGroup.getByRole("button", { name: "Record departure" }).click();
        await page.getByText("Current presence: Here", { exact: true }).waitFor();
        // Confirm stays available; the unverified authorization is explained on its checkbox.
        await page.getByRole("button", { name: "Confirm departure" }).click();
        await page.getByText("Current presence: Here", { exact: true }).waitFor();
        assert.equal(
          await page
            .getByRole("checkbox", { name: "Identity and release authorization verified" })
            .getAttribute("aria-invalid"),
          "true",
        );
        await page.getByRole("checkbox", { name: "Identity and release authorization verified" }).check();
        await page.getByRole("button", { name: "Confirm departure" }).click();
        for (const person of ["Sam Rivera", "Maya Chen", "Taylor Brooks"])
          await page
            .getByRole("group", { name: person + " — room presence" })
            .getByRole("button", { name: "Mark absent" })
            .click();
        await page.getByRole("button", { name: "Close room" }).click();
        await page.getByText("Room closed", { exact: true }).waitFor();
        await page.getByRole("link", { name: "Return to your day" }).click();
        await page.getByRole("link", { name: "Parallel learning support lab" }).waitFor();
        await page.goto(origin + "/#/teaching/classes/digital?mode=instructor");
        await page.getByRole("tab", { name: "Attendance" }).click();
        assert.equal(
          await page
            .getByRole("group", { name: "Alex Morgan — Dec 7" })
            .getByRole("radio", { name: "Present" })
            .isChecked(),
          true,
        );
      },
    },
    {
      name: "administration-routes",
      signedIn: true,
      run: async () => {
        for (const [path, name] of [
          ["/registrar", "registrar"],
          ["/site-overview", "site-overview"],
          ["/organizations", "organizations"],
          ["/organizations/community", "organization"],
          ["/organizations/community/people", "people"],
          ["/organizations/community/sites/center", "site"],
          ["/programs", "programs"],
          ["/programs/digital", "program"],
          ["/deployments", "deployments"],
          ["/deployments/pilot", "deployment"],
          ["/classes", "classes"],
          ["/classes/digital", "class-record"],
          ["/enrollments", "enrollment"],
          ["/register/digital", "registration"],
          ["/learning/assignments", "assignments"],
          ["/learning/grades", "grades"],
          ["/learning/attendance", "attendance"],
          ["/learning/records", "transcripts"],
          ["/learning/report-cards", "report-cards"],
          ["/learning/credentials", "credentials"],
          ["/messages", "messages"],
          ["/notifications", "notifications"],
          ["/calendar", "calendar"],
          ["/calendar/session/m3", "event"],
          ["/organizations/community/sites/center/launch", "launch"],
        ]) {
          await page.goto(origin + "/#" + path);
          await page.getByRole("main").waitFor();
          assert.equal(await page.getByRole("heading", { name: "Experience unavailable" }).count(), 0, path);
          if (path === "/notifications")
            await page.getByRole("main").getByRole("region", { name: "Activity feed" }).waitFor();
          await verifySurface(name);
        }
        // The organization's site directory lists every shared site record with its status, and the partner
        // site opens its own record without leaving it when switching tabs.
        await page.goto(origin + "/#/organizations/community?tab=sites");
        const sites = page.getByRole("table", { name: "Sites" });
        await sites.getByRole("row", { name: /Community Learning Center.*Launching/ }).waitFor();
        await sites.getByRole("link", { name: "East Bay Learning Center", exact: true }).click();
        await page.getByRole("heading", { name: "East Bay Learning Center", exact: true, level: 1 }).waitFor();
        await page.getByRole("tab", { name: "Programs", exact: true }).click();
        await page.getByText("No programs found", { exact: true }).waitFor();
        assert.match(page.url(), /\/sites\/east-bay\?tab=programs$/);
        await page.reload();
        await page.getByText("No programs found", { exact: true }).waitFor();
        await page.getByRole("tab", { name: "Overview", exact: true }).click();
        await page.getByText("Independent educator affiliation", { exact: true }).waitFor();
        await verifySurface("partner-site");

        // Class creation starts from the Classes directory and opens the Program and Class setup.
        await page.goto(origin + "/#/classes");
        await page.getByRole("button", { name: "Create class", exact: true }).click();
        await page.waitForURL("**/#/programs/create");
        await page.getByRole("heading", { name: "Create program", exact: true, level: 1 }).waitFor();

        // Staff recruitment: invite, validate, accept, activate and deactivate a site role. Active staff
        // appear on the host site's Staff tab and in the person record; inactive access is retained, not shown.
        await page.goto(origin + "/#/organizations/community/people");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        const invite = page.getByRole("dialog", { name: "Invite staff" });
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await invite.getByText("Enter the staff member's name.", { exact: true }).waitFor();
        await invite.getByText("Enter an email address such as name@example.org.", { exact: true }).waitFor();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Priya Raman");
        await invite.getByRole("textbox", { name: "Email address" }).fill("priya.raman@example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Registrar");
        await invite.getByRole("combobox", { name: "Site" }).selectOption("east-bay");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        const people = page.getByRole("table", { name: "People" });
        await people
          .getByRole("row", { name: /Priya Raman.*Registrar.*East Bay Learning Center.*Invitation sent/ })
          .waitFor();
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Priya Raman");
        await invite.getByRole("textbox", { name: "Email address" }).fill("PRIYA.RAMAN@example.org");
        await invite.getByRole("combobox", { name: "Site" }).selectOption("east-bay");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await invite
          .getByText("This person already has an invitation or access at this site.", { exact: true })
          .waitFor();
        await invite.getByRole("button", { name: "Cancel", exact: true }).click();
        const staffAction = async (label) => {
          await page.getByRole("button", { name: "Actions for Priya Raman", exact: true }).click();
          await page.getByRole("menuitem", { name: label, exact: true }).click();
        };
        await staffAction("Record invitation acceptance");
        await people.getByRole("row", { name: /Priya Raman.*Accepted · awaiting activation/ }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/east-bay?tab=staff");
        assert.equal(await page.getByRole("link", { name: "Priya Raman", exact: true }).count(), 0);
        await page.goto(origin + "/#/organizations/community/people");
        await staffAction("Activate site access");
        await people.getByRole("row", { name: /Priya Raman.*Active/ }).waitFor();
        await page.reload();
        await people.getByRole("row", { name: /Priya Raman.*Active/ }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/east-bay?tab=staff");
        await page.getByRole("link", { name: "Priya Raman", exact: true }).click();
        await page.getByRole("heading", { name: "Priya Raman", exact: true, level: 1 }).waitFor();
        await page.getByRole("link", { name: "East Bay Learning Center", exact: true }).waitFor();
        assert.equal(await page.getByText("Community Learning Center", { exact: true }).count(), 0);
        await verifySurface("invited-staff-profile");
        await page.goto(origin + "/#/organizations/community/people");
        await staffAction("Deactivate site access");
        await people.getByRole("row", { name: /Priya Raman.*Access inactive/ }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/east-bay?tab=staff");
        assert.equal(await page.getByRole("link", { name: "Priya Raman", exact: true }).count(), 0);
        await page.goto(origin + "/#/organizations/community/people");
        await staffAction("Reactivate site access");
        await people.getByRole("row", { name: /Priya Raman.*Active/ }).waitFor();

        // A mistaken pending invitation is withdrawn with confirmation, kept as history and corrected.
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Sam Ortiz");
        await invite.getByRole("textbox", { name: "Email address" }).fill("sam.ortiz@example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Specialist");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        const pendingSam = people.getByRole("row", { name: /Sam Ortiz.*Specialist.*Invitation sent/ });
        await pendingSam.getByRole("button", { name: "Actions for Sam Ortiz", exact: true }).click();
        await page.getByRole("menuitem", { name: "Withdraw invitation", exact: true }).click();
        const withdraw = page.getByRole("dialog", { name: "Withdraw invitation?" });
        await withdraw.getByText(/Sam Ortiz will not be able to accept it/).waitFor();
        await withdraw.getByRole("button", { name: "Cancel", exact: true }).click();
        await pendingSam.waitFor();
        await pendingSam.getByRole("button", { name: "Actions for Sam Ortiz", exact: true }).click();
        await page.getByRole("menuitem", { name: "Withdraw invitation", exact: true }).click();
        await withdraw.getByRole("button", { name: "Withdraw invitation", exact: true }).click();
        const withdrawnSam = people.getByRole("row", { name: /Sam Ortiz.*Specialist.*Invitation withdrawn/ });
        await withdrawnSam.waitFor();
        await withdrawnSam.getByRole("button", { name: "Actions for Sam Ortiz", exact: true }).click();
        assert.equal(await page.getByRole("menuitem", { name: "Withdraw invitation", exact: true }).count(), 0);
        assert.equal(
          await page.getByRole("menuitem", { name: "Record invitation acceptance", exact: true }).count(),
          0,
        );
        await page.keyboard.press("Escape");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        await invite.getByRole("textbox", { name: "Full name" }).fill("Sam Ortiz");
        await invite.getByRole("textbox", { name: "Email address" }).fill("sam.ortiz@example.org");
        await invite.getByRole("combobox", { name: "Role" }).selectOption("Room facilitator");
        await invite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await people.getByRole("row", { name: /Sam Ortiz.*Room facilitator.*Invitation sent/ }).waitFor();
        await page.reload();
        await withdrawnSam.waitFor();
        await people.getByRole("row", { name: /Sam Ortiz.*Room facilitator.*Invitation sent/ }).waitFor();

        // Fresh community learners enter the original pilot through the same operational placement ledger.
        // Neither record requires an account; attendance and capacity derive from the resulting roster.
        for (const [name, email] of [
          ["Rosa Delgado", ""],
          ["Theo Bennett", "theo.bennett@example.org"],
        ]) {
          await page.getByRole("button", { name: "Add learner", exact: true }).click();
          const learner = page.getByRole("dialog", { name: "Add learner", exact: true });
          await learner.getByRole("textbox", { name: "Full name" }).fill(name);
          if (email) await learner.getByRole("textbox", { name: "Email address" }).fill(email);
          await learner.getByRole("button", { name: "Add learner", exact: true }).click();
          await people.getByRole("row", { name: new RegExp(name + ".*Learner") }).waitFor();
        }
        await page.reload();
        await people.getByRole("row", { name: /Rosa Delgado.*Learner/ }).waitFor();
        await people.getByRole("row", { name: /Theo Bennett.*Learner/ }).waitFor();
        await page.goto(origin + "/#/classes/digital");
        for (const name of ["Rosa Delgado", "Theo Bennett"]) {
          await page.getByRole("button", { name: "Register learner", exact: true }).click();
          const registration = page.getByRole("dialog", { name: "Register learner", exact: true });
          await registration.getByLabel("Learner", { exact: true }).selectOption({ label: name });
          await registration.getByRole("button", { name: "Confirm registration", exact: true }).click();
        }
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        const pilotRoster = page.getByRole("table", { name: "Roster" });
        await pilotRoster.getByText("Rosa Delgado", { exact: true }).waitFor();
        await pilotRoster.getByText("Theo Bennett", { exact: true }).waitFor();
        await page.reload();
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await pilotRoster.getByText("Rosa Delgado", { exact: true }).waitFor();
        await pilotRoster.getByText("Theo Bennett", { exact: true }).waitFor();
        await verifySurface("pilot-multi-learner-roster");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("pilot-multi-learner-roster-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/teaching/classes/digital?mode=instructor&tab=attendance");
        await page.getByRole("group", { name: "Rosa Delgado — Dec 7" }).getByRole("radio", { name: "Present" }).check();
        await page.getByRole("group", { name: "Theo Bennett — Dec 7" }).getByRole("radio", { name: "Absent" }).check();
        await page.getByRole("button", { name: "Save attendance", exact: true }).click();
        await page.getByRole("tabpanel", { name: "Attendance" }).getByText("Attendance saved.").waitFor();
        await page.reload();
        await page.getByRole("tab", { name: "Attendance", exact: true }).click();
        assert.equal(
          await page
            .getByRole("group", { name: "Rosa Delgado — Dec 7" })
            .getByRole("radio", { name: "Present" })
            .isChecked(),
          true,
        );
        assert.equal(
          await page
            .getByRole("group", { name: "Theo Bennett — Dec 7" })
            .getByRole("radio", { name: "Absent" })
            .isChecked(),
          true,
        );

        // Journey 17: the organization administrator invites a scoped role, the person accepts it, and the
        // organization revokes it; the platform administrator disables and re-enables the global account.
        await page.goto(origin + "/#/platform/accounts");
        await page.reload();
        const authority = page.getByRole("region", { name: "Identity and scoped authority" });
        const acting = authority.getByLabel("Acting responsibility");
        const effective = (value) => authority.getByText(value, { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Create role invitation", exact: true }).click();
        await page.getByText("Registrar invitation created for Alex Morgan · North site.", { exact: true }).waitFor();
        await authority.getByText("Global account status", { exact: true }).waitFor();
        await effective("Active");
        await effective("Instructor · North site");
        await acting.selectOption("person");
        await authority.getByRole("button", { name: "Accept Registrar invitation", exact: true }).click();
        await effective("Instructor · North site, Registrar · North site");
        await page.reload();
        await page
          .getByRole("region", { name: "Identity and scoped authority" })
          .getByLabel("Acting responsibility")
          .selectOption("platform");
        await effective("Instructor · North site, Registrar · North site");
        await authority.getByRole("button", { name: "Disable global account", exact: true }).click();
        await effective("Disabled");
        await effective("None");
        await authority.getByRole("button", { name: "Enable global account", exact: true }).click();
        await effective("Instructor · North site, Registrar · North site");
        await acting.selectOption("organization");
        await authority.getByRole("button", { name: "Revoke Registrar · North site", exact: true }).click();
        await effective("Instructor · North site");
        await page.reload();
        await page
          .getByRole("region", { name: "Identity and scoped authority" })
          .getByText("Instructor · North site", { exact: true })
          .first()
          .waitFor();
        assert.equal(
          (await page
            .getByRole("region", { name: "Identity and scoped authority" })
            .getByText("Revoked", { exact: true })
            .count()) > 0,
          true,
        );
      },
    },
    {
      name: "cross-workspace-learner-journey",
      signedIn: true,
      run: async () => {
        // Mobile correspondence: enter the authorized learner workspace before opening the inbox.
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto(origin + "/#/messages");
        await page.locator('[data-conversation-id="welcome"] button').click();
        const reply = page.getByRole("textbox", { name: /^Message(?:\s|$)/ });
        await reply.waitFor();
        await page.evaluate(() => window.scrollTo(0, 0));
        await verifySurface("mobile-private-conversation");
        const replyBox = await reply.boundingBox();
        const bottomNav = await page.getByRole("navigation", { name: "Mobile primary destinations" }).boundingBox();
        const sendBox = await page.getByRole("button", { name: "Send message", exact: true }).boundingBox();
        assert.ok(
          replyBox &&
            sendBox &&
            replyBox.y >= 0 &&
            Math.max(replyBox.y + replyBox.height, sendBox.y + sendBox.height) <= (bottomNav?.y ?? 844),
          "Mobile composer clearance: " + JSON.stringify({ replyBox, sendBox, bottomNav }),
        );
        await page.getByRole("button", { name: "Back to conversations" }).click();
        await page.locator('[data-conversation-id="welcome"] button').waitFor();
        await page.goto(origin + "/#/calendar");
        await page.getByRole("tab", { name: "Agenda", selected: true }).waitFor();
        await page.getByRole("tab", { name: "Month" }).click();
        await page.reload();
        await page.getByRole("tab", { name: "Month", selected: true }).waitFor();
        await page.setViewportSize({ width: 1440, height: 900 });
        // Calendar quick preview and scoped record round trip use the same canonical record.
        await page.goto(origin + "/#/teaching");
        await page.goto(origin + "/#/calendar?date=2026-12-09&scope=class");
        await page.getByRole("tab", { name: "Month" }).click();
        await page
          .getByRole("button", { name: /^Due 5:00 PM Fact checking$/ })
          .first()
          .click();
        await page
          .getByRole("dialog", { name: "Fact checking" })
          .getByRole("link", { name: "Open assignment" })
          .click();
        await page.waitForURL("**/#/learning/assignments/a2?scope=class");
        await page.getByRole("link", { name: "Back to calendar" }).click();
        await page.waitForURL("**/#/calendar?date=2026-12-09&event=due-a2&scope=class");
        await page.getByRole("dialog").getByRole("link", { name: "Open assignment" }).waitFor();
        await page.goto(origin + "/#/calendar?date=2026-12-09");
        await page.getByRole("button", { name: "Create event" }).click();
        await page.getByRole("button", { name: "Find a time" }).click();
        await page.getByRole("region", { name: "Participant availability" }).waitFor();
        const suggestedTime = page.getByRole("group", { name: "Suggested times" }).getByRole("radio").first();
        await suggestedTime.check();
        assert.equal(await suggestedTime.isChecked(), true);
        const suggestedMinute = Number(await suggestedTime.inputValue());
        const expectedStart =
          String(Math.floor(suggestedMinute / 60)).padStart(2, "0") +
          ":" +
          String(suggestedMinute % 60).padStart(2, "0");
        assert.equal(await page.getByLabel("Starts").inputValue(), expectedStart);
        await page.getByRole("button", { name: "Discard" }).click();
        // Calendar deep links must open the selected record, not a generic calendar or default session.
        await page.goto(origin + "/#/teaching");
        await page.goto(origin + "/#/calendar?date=2026-12-03&event=m2");
        const sessionPreview = page.getByRole("dialog");
        await sessionPreview.getByRole("link", { name: "Open session details" }).click();
        await page.waitForURL("**/#/calendar/events/m2");
        await page.getByRole("link", { name: "Open class", exact: true }).waitFor();
        await page.getByRole("link", { name: "Return to selected event in calendar" }).click();
        await page.waitForURL("**/#/calendar?date=2026-12-03&event=m2");
        await page.getByRole("dialog").getByRole("link", { name: "Open class" }).waitFor();
        await page.goto(origin + "/#/calendar?date=2026-12-09&event=due-a2");
        await page.getByRole("dialog").getByRole("link", { name: "Open assignment" }).click();
        await page.waitForURL("**/#/learning/assignments/a2");
        await page.getByRole("heading", { name: "Fact checking", exact: true }).waitFor();
        await page.getByRole("link", { name: "Back to calendar" }).click();
        await page.waitForURL("**/#/calendar?date=2026-12-09&event=due-a2");
        await page.reload();
        await page.getByRole("dialog").getByRole("link", { name: "Open assignment" }).waitFor();
        await page.goto(origin + "/#/platform/accounts");
        await page.goto(origin + "/#/calendar?date=2026-12-09&event=due-a2");
        await page.getByRole("dialog").getByText("This event is unavailable in your current workspace.").waitFor();
        assert.equal(await page.getByRole("dialog").getByRole("link", { name: "Open assignment" }).count(), 0);
        // One canonical event follows organizer -> learner -> waitlist -> attendance -> feedback.
        await page.goto(origin + "/#/events");
        await page.getByRole("button", { name: "Create event", exact: true }).click();
        await page.getByLabel("Event title", { exact: false }).fill("Reference event lifecycle");
        await page.getByLabel("Location or online meeting").fill("Online");
        await page.getByLabel("Capacity", { exact: false }).fill("1");
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.waitForURL("**/#/events/event-*");
        const lifecycleEventUrl = page.url();
        await page.getByRole("button", { name: "Publish event" }).click();
        await page.getByRole("link", { name: "Show in calendar" }).waitFor();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning");
        await page.getByRole("link", { name: "My Learning", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("button", { name: "Register", exact: true }).click();
        await page.getByText("Your place is confirmed.", { exact: true }).waitFor();
        await page.goto(origin + "/#/family");
        await page.getByRole("link", { name: "My Family", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("button", { name: "Join waitlist" }).click();
        await page.getByText("You are on the waitlist. Vacancies are promoted in queue order.").waitFor();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning");
        await page.getByRole("link", { name: "My Learning", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("button", { name: "Withdraw registration" }).click();
        await page.goto(origin + "/#/family");
        await page.getByRole("link", { name: "My Family", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByText("Your place is confirmed.", { exact: true }).waitFor();
        await page.goto(origin + "/#/events");
        await page.getByRole("button", { name: "Create event", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("button", { name: "Start event" }).click();
        await page.getByRole("button", { name: "Present", exact: true }).click();
        await page.getByRole("button", { name: "Complete event" }).click();
        await page.getByLabel("Follow-up message").fill("Thank you for attending.");
        await page.getByRole("button", { name: "Save follow-up" }).click();
        await page.goto(origin + "/#/family");
        await page.getByRole("link", { name: "My Family", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("tab", { name: "Follow-up" }).click();
        await page.getByRole("textbox", { name: "Feedback", exact: true }).fill("Excellent workshop.");
        await page.getByRole("button", { name: "Save feedback" }).click();
        await page.reload();
        await page.getByRole("tab", { name: "Follow-up" }).click();
        assert.equal(
          await page.getByRole("textbox", { name: "Feedback", exact: true }).inputValue(),
          "Excellent workshop.",
        );
        await page.goto(origin + "/#/events");
        await page.getByRole("button", { name: "Create event", exact: true }).waitFor();
        await page.goto(lifecycleEventUrl);
        await page.getByRole("tab", { name: "Reporting" }).click();
        await page.getByText("Feedback responses", { exact: true }).waitFor();
        await verifySurface("event-lifecycle-reporting");
        await page.goto(origin + "/#/register/digital");
        await assertHeld(page.getByRole("button", { name: "Confirm registration" }));
        await page.goto(origin + "/#/registrar");
        await page.getByRole("button", { name: "Open Morgan Chen", exact: true }).click();
        await page.waitForURL("**/#/enrollments?review=applicant");
        await page.reload();
        await page.getByRole("button", { name: "Confirm placement", exact: true }).waitFor();
        await page.getByRole("button", { name: "Confirm placement" }).click();
        await page.goto(origin + "/#/registrar");
        await page.getByText("Available places", { exact: true }).waitFor();
        await page.getByRole("heading", { name: "Enrollment work queue" }).waitFor();
        assert.equal(
          await page
            .getByRole("table", { name: "Enrollment applications" })
            .getByText("Morgan Chen", { exact: true })
            .count(),
          0,
        );
        await verifySurface("registrar-after-registration");
        await page.goto(origin + "/#/teaching/classes/digital?mode=instructor");
        await page.getByRole("tab", { name: "Roster" }).click();
        await page.getByRole("table", { name: "Roster" }).getByText("Morgan Chen", { exact: true }).waitFor();
        await verifySurface("instructor-after-registration");
        for (const [path, name] of [
          ["/intelligence", "intelligence"],
          ["/intelligence/geography", "geography"],
          ["/intelligence/funding", "funding"],
          ["/intelligence/impact", "impact"],
          ["/reports", "reports"],
          ["/reports/participation", "analysis"],
          ["/platform/accounts", "platform"],
          ["/organizations/community/campaigns", "campaigns"],
          ["/organizations/community/professional-services", "services"],
          ["/assistant", "assistant"],
          ["/curriculum", "curriculum"],
          ["/learning/classroom-connect", "connect"],
          ["/assessment-scoring/pilot", "scoring"],
          ["/courses/digital", "course"],
          ["/learning/study-groups/digital", "studyGroup"],
          ["/account/profile/professional", "professional"],
          ["/conferences", "conferences"],
          ["/study-groups", "groups"],
          ["/events", "events"],
        ]) {
          await page.goto(origin + "/#" + path);
          await page.getByRole("main").waitFor();
          assert.equal(await page.getByRole("heading", { name: "Experience unavailable" }).count(), 0, path);
          await verifySurface("extended-" + name);
        }
        await page.goto(origin + "/#/curriculum");
        await page.getByRole("link", { name: "AI & Digital Skills", exact: true }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await page.goto(origin + "/#/catalog");
        await page.getByRole("button", { name: "Adopt published version" }).click();
        await page.getByRole("button", { name: "Pin adopted version to class" }).click();
        await page.goto(origin + "/#/curriculum/digital");
        await page.reload();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await page.getByRole("textbox", { name: /Section title/ }).fill("Revised introduction");
        await assertHeld(page.getByRole("button", { name: "Publish saved curriculum" }));
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 2", { exact: true }).waitFor();
        await page.goto(origin + "/#/catalog");
        await page.getByRole("button", { name: "Adopt published version" }).click();
        await page.reload();
        await assertHeld(page.getByRole("button", { name: "Pin adopted version to class" }));
        await verifySurface("catalog-adoption");
        await page.goto(origin + "/#/curriculum/digital");
        await page.getByRole("button", { name: "Curriculum library", exact: true }).click();
        await page.getByRole("button", { name: "Create course", exact: true }).click();
        const createCourse = page.getByRole("dialog", { name: "Create course" });
        await createCourse.getByLabel(/Course code/).fill("WORK-101");
        await createCourse.getByLabel(/Subject/).fill("Workforce");
        await createCourse.getByLabel(/Course title/).fill("Workplace communication");
        await createCourse.getByRole("button", { name: "Create course", exact: true }).click();
        await page.getByRole("heading", { name: "Workplace communication", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Workplace communication", exact: true }).waitFor();
        // A new course cannot be approved or published until each section has learner-facing content.
        await page
          .getByText("Add learning content to “Introduction” before approving this draft.", { exact: true })
          .waitFor();
        await assertHeld(page.getByRole("button", { name: "Approve saved draft" }));
        await assertHeld(page.getByRole("button", { name: "Publish saved curriculum" }));
        await page.getByRole("textbox", { name: "Learning content" }).fill("Practice a clear, respectful request.");
        await page.getByRole("button", { name: "Save draft" }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Curriculum library", exact: true }).click();
        await page
          .getByRole("table", { name: "Curriculum library" })
          .getByRole("row", { name: /Workplace communication.*Version 1/ })
          .waitFor();
        await verifySurface("curriculum-library");
        await page.goto(origin + "/#/account/profile/professional");
        await page.getByRole("button", { name: "Edit profile" }).click();
        await page.getByRole("textbox", { name: /Professional name/ }).fill("Jordan M. Williams");
        await page.getByRole("button", { name: "Save profile version" }).click();
        await page.getByText("Profile version saved.").waitFor();
        await page.getByRole("tab", { name: "Publication" }).click();
        await page.getByRole("button", { name: "Publish saved profile" }).click();
        await page.getByRole("button", { name: "View published profile" }).click();
        await page.getByRole("heading", { name: "Jordan M. Williams" }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Jordan M. Williams" }).waitFor();
        await verifySurface("published-profile");
        await page.goto(origin + "/#/learning/classes/digital");
        await page.getByRole("link", { name: "Jordan M. Williams", exact: true }).waitFor();
        await verifySurface("class-after-profile-publication");
        await page.goto(origin + "/#/organizations/community/sites/center/launch");
        await page.getByRole("heading", { name: "Let’s bring your vision to life." }).waitFor();
        await page
          .getByRole("textbox", { name: "Share your ideas, notes or links" })
          .fill("Community learning and practical skills");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByText("What would make this launch a success for your community?", { exact: true }).waitFor();
        await page.getByRole("link", { name: "Our community", exact: true }).click();
        await page.getByRole("button", { name: "Older adults (55+)", exact: true }).click();
        await page
          .getByRole("textbox", { name: "Share your ideas, notes or links" })
          .fill("Flexible classes and patient support");
        await page.reload();
        assert.equal(
          await page.getByRole("button", { name: "Older adults (55+)", exact: true }).getAttribute("aria-pressed"),
          "true",
        );
        assert.equal(
          await page.getByRole("textbox", { name: "Share your ideas, notes or links" }).inputValue(),
          "Flexible classes and patient support",
        );
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.getByText("Where do the people you want to serve live?", { exact: false }).waitFor();
        await page.getByRole("textbox", { name: "Share your ideas, notes or links" }).fill("South Hayward");
        await page.getByRole("button", { name: "Send message", exact: true }).click();
        await page.reload();
        assert.equal(await page.locator('[data-conversation-message="user"]').count(), 2);
        assert.equal(await page.getByRole("textbox", { name: "Share your ideas, notes or links" }).count(), 1);
        await verifySurface("conversational-launch-community");
        await page.getByRole("link", { name: "People & hiring", exact: true }).click();
        await page.getByRole("heading", { name: "Let’s find the people who will bring this to life." }).waitFor();
        await page.getByRole("link", { name: "Enrollment", exact: true }).click();
        await page.getByRole("heading", { name: "Let’s make joining easy and welcoming." }).waitFor();
        await verifySurface("conversational-launch-enrollment");
        await page.goto(origin + "/#/organizations/community/sites/center/launch?legacy=1");
        const stages = page.getByRole("navigation", { name: "Launch stages" });
        await stages.getByRole("button", { name: "Establish", exact: true }).click();
        await page.getByRole("button", { name: "Save site profile" }).click();
        await page.getByLabel(/Site type/).selectOption("church_community");
        await page.getByLabel(/Faith orientation/).selectOption("faith_based");
        await page.getByLabel(/Faith tradition/).selectOption("christian");
        await page.getByLabel(/Hosting organization/).fill("Example Church");
        await page.getByLabel("Delivery preference").selectOption("both");
        await page.getByLabel(/Purpose and site story/).fill("Learning together in our neighborhood.");
        await page.getByRole("checkbox", { name: /Allow website copy suggestions from this Site Story/ }).check();
        await page.getByRole("button", { name: "Save site information" }).click();
        await page.getByRole("checkbox", { name: "Adult Learning", exact: true }).check();
        await page.getByRole("checkbox", { name: "Evenings", exact: true }).check();
        await page.getByRole("button", { name: "Save program intent" }).click();
        await page.getByRole("link", { name: "Site profile and spaces", exact: true }).click();
        await page.waitForURL("**/#/organizations/community/sites/center");
        await page.getByRole("link", { name: "Operations", exact: true }).click();
        await page.waitForURL("**/#/organizations/community/sites/center?tab=operations");
        await page.getByRole("heading", { name: "Public presence", exact: true }).waitFor();
        await page.getByRole("link", { name: "Programs and classes", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        assert.equal(await page.getByLabel("Program name").getAttribute("aria-invalid"), "true");
        await page.getByLabel("Program name").fill("Community digital confidence");
        await page
          .getByLabel("Purpose and learning outcomes")
          .fill("Practice safe and confident digital participation.");
        await page.getByLabel("Intended audience").fill("Adult learners");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Learning experience").selectOption("workshop");
        await page.reload();
        assert.equal(await page.getByLabel("Learning experience").inputValue(), "workshop");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create program", exact: true }).click();
        await page.getByText("Planning · not configured", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Planning · not configured", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Set up program and class", exact: true }).click();
        await page.waitForURL("**/#/catalog/setup?program=program-1");
        await page.getByRole("combobox", { name: "Curriculum source", exact: true }).waitFor();
        await page.getByText("Published curriculum to adopt", { exact: true }).waitFor();
        // The newly published course is an available Program curriculum source.
        const newCourse = page
          .getByRole("combobox", { name: "Curriculum source", exact: true })
          .getByRole("option", { name: "Workplace communication", exact: true });
        assert.equal(await newCourse.isDisabled(), false);
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("0");
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("16");
        await page.getByRole("textbox", { name: "Local delivery notes" }).fill("Neighborhood workshop");
        // Every Program Class runs at an approved site; the Center is the default and East Bay is available.
        const classSite = page.getByRole("combobox", { name: "Class site", exact: true });
        assert.equal(await classSite.inputValue(), "center");
        assert.equal(
          await classSite.getByRole("option", { name: "East Bay Learning Center", exact: true }).isDisabled(),
          false,
        );
        await page.getByLabel("First session end").fill("17:00");
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        await page.getByLabel("First session end").fill("19:30");
        await page.reload();
        assert.equal(await page.getByRole("spinbutton", { name: /Local class capacity/ }).inputValue(), "16");
        assert.equal(
          await page.getByRole("textbox", { name: "Local delivery notes" }).inputValue(),
          "Neighborhood workshop",
        );
        assert.equal(await page.getByLabel("First session date").inputValue(), "2026-12-19");
        assert.equal(await page.getByLabel("First session start").inputValue(), "18:00");
        assert.equal(await page.getByLabel("First session end").inputValue(), "19:30");
        await verifySurface("planned-program-class-setup");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("planned-program-class-setup-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create class and save deployment", exact: true }).click();
        await page.waitForURL(/#\/programs\?program=program-1(?:&class=program-1)?$/);
        await page.getByText("Configured · registration closed", { exact: true }).waitFor();
        await page.getByText("AI & Digital Skills · Version 2", { exact: true }).waitFor();
        await verifySurface("planned-program-configured");
        await page.reload();
        await page.getByText("Neighborhood workshop", { exact: true }).waitFor();
        await page.goto(origin + "/#/classes");
        await page.getByRole("table", { name: "Classes", exact: true }).waitFor();
        await page.getByRole("link", { name: "Community digital confidence", exact: true }).click();
        await page.waitForURL(/#\/programs\?program=program-1(?:&class=program-1)?$/);
        await page.getByText("Configured · registration closed", { exact: true }).waitFor();
        await page.goto(origin + "/#/classes");
        await page
          .getByRole("row", { name: /Community digital confidence/ })
          .getByRole("cell", { name: "0 / 16", exact: true })
          .waitFor();
        await page.goto(origin + "/#/deployments");
        await page.getByRole("table", { name: "Deployments", exact: true }).waitFor();
        await page.getByRole("link", { name: "Community digital confidence deployment", exact: true }).click();
        await page.waitForURL(/#\/programs\?program=program-1(?:&class=program-1)?$/);
        await page.getByText("AI & Digital Skills · Version 2", { exact: true }).waitFor();
        await page.goto(origin + "/#/catalog/setup?program=program-999");
        await page.getByRole("heading", { name: "Program not found", exact: true }).waitFor();

        const switchWorkspace = async (name) => {
          await page.getByRole("button", { name: /^Switch workspace:/ }).click();
          await page
            .getByRole("dialog", { name: "Switch workspace", exact: true })
            .getByRole("button", { name })
            .click();
        };
        // Configured Classes stay private until publication, even when their schedule is complete.
        await switchWorkspace(/Danielle Mitchell/);
        await page.waitForURL("**/#/adult");
        await page.goto(origin + "/#/learning?section=discover");
        await page.getByRole("heading", { name: "My Learning", exact: true, level: 1 }).waitFor();
        assert.equal(await page.getByText("Community digital confidence", { exact: true }).count(), 0);

        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/programs?program=program-1");
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByText("Published · registration closed", { exact: true }).waitFor();
        await page
          .getByRole("status")
          .filter({
            hasText: "Class published. Updated discovery, deployment, calendar, facilitation and intelligence.",
          })
          .waitFor();
        await verifySurface("planned-program-published");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("planned-program-published-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/community/classes/program-1");
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Registration closed", exact: true }).count(), 0);
        await page.goto(origin + "/#/programs?program=program-1");
        await page.getByRole("button", { name: "Open registration", exact: true }).click();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Published · registration open", { exact: true }).waitFor();
        // The site record lists the configured Program with its live registration state.
        await page.goto(origin + "/#/organizations/community/sites/center?tab=programs");
        await page
          .getByRole("table", { name: "Programs" })
          .getByRole("row", { name: /Community digital confidence.*Registration open/ })
          .waitFor();

        // The same published record is discoverable and enrollable in an independent personal workspace.
        await switchWorkspace(/Danielle Mitchell/);
        await page.waitForURL("**/#/adult");
        await page.goto(origin + "/#/learning?section=discover");
        await page.getByRole("link", { name: "Community digital confidence", exact: true }).first().click();
        await page.waitForURL("**/#/community/classes/program-1");
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        await verifySurface("planned-program-public-details");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("planned-program-public-details-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Save for later", exact: true }).click();
        const savedProgram = page.getByRole("button", { name: "Remove saved class", exact: true });
        await savedProgram.waitFor();
        assert.equal(await savedProgram.getAttribute("aria-pressed"), "true");
        await page.getByRole("button", { name: "Share class", exact: true }).click();
        const shareProgram = page.getByRole("dialog", { name: "Share class", exact: true });
        await shareProgram.waitFor();
        assert.equal(
          await shareProgram.getByRole("textbox", { name: "Public class link" }).inputValue(),
          origin + "/#/community/classes/program-1",
        );
        await shareProgram.getByRole("combobox", { name: "Recommend to another learner" }).selectOption("olderAdult");
        await shareProgram.getByRole("button", { name: "Send recommendation", exact: true }).click();
        await shareProgram
          .getByText("Recommendation added to the recipient’s notifications.", { exact: true })
          .waitFor();
        await page.getByRole("button", { name: "Close Share class", exact: true }).click();
        await page.getByRole("button", { name: "Continue to registration", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Make learning personal", exact: true })
          .getByRole("button", { name: "Skip and register", exact: true })
          .click();
        await page.waitForURL("**/#/personal-learning/classes/program-1");
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        await verifySurface("planned-program-registered-class");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("planned-program-registered-class-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.reload();
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        const persistedSavedProgram = page.getByRole("button", { name: "Remove saved class", exact: true });
        await persistedSavedProgram.waitFor();
        assert.equal(await persistedSavedProgram.getAttribute("aria-pressed"), "true");
        await page.goto(origin + "/#/calendar?date=2026-12-19&event=learning-program-1");
        await page
          .getByRole("dialog")
          .getByText(/Community digital confidence \(Registered\)/)
          .waitFor();
        await page.keyboard.press("Escape");

        // The center reports the pilot Class and the new Program Class from the same evidence.
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.getByText("Across 2 Classes at this site", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/center");
        await page.getByRole("main").getByText("Published Classes", { exact: true }).waitFor();
        await page.getByRole("main").getByText("2", { exact: true }).first().waitFor();

        await switchWorkspace(/Evelyn Brooks/);
        await page.waitForURL("**/#/older-adult");
        await page.goto(origin + "/#/notifications");
        await page.getByRole("heading", { name: "Notifications", exact: true, level: 1 }).waitFor();
        const recommendationActivity = page.getByRole("tabpanel", { name: "Activity" });
        await recommendationActivity.getByText("Class recommended to you", { exact: true }).waitFor();
        await recommendationActivity
          .getByText("Adult learner · Community digital confidence", { exact: true })
          .waitFor();
        await recommendationActivity.getByRole("button", { name: "Actions: Class recommended to you" }).click();
        await page.getByRole("menuitem", { name: "Mark as read", exact: true }).click();
        await page.getByRole("button", { name: "Notification inbox", exact: true }).waitFor();
        await page.reload();
        await recommendationActivity.getByText("Class recommended to you", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Notification inbox", exact: true }).waitFor();

        await switchWorkspace(/Classroom instructor/);
        await page.waitForURL("**/#/teaching");
        await page.getByText("Community digital confidence", { exact: true }).first().waitFor();
        await page.getByText(/Curriculum version 2/).waitFor();
        await page.getByText("1 learner", { exact: true }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/programs?program=program-1");
        await page.getByText("1 / 16", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Close registration", exact: true }).click();
        await page.getByText("Published · registration closed", { exact: true }).waitFor();
        await verifySurface("planned-program-registration-closed");
        await page.goto(origin + "/#/classes");
        await page
          .getByRole("row", { name: /Community digital confidence/ })
          .getByRole("cell", { name: "1 / 16", exact: true })
          .waitFor();
        await page.goto(origin + "/#/deployments");
        await page.getByRole("link", { name: "Community digital confidence deployment", exact: true }).waitFor();

        // Closing new registration does not remove or block an existing personal placement.
        await switchWorkspace(/Danielle Mitchell/);
        await page.waitForURL("**/#/adult");
        await page.goto(origin + "/#/community/classes/program-1");
        const openRegisteredClass = page.getByRole("button", { name: "Open my class", exact: true });
        await openRegisteredClass.waitFor();
        assert.equal(await openRegisteredClass.isDisabled(), false);
        await openRegisteredClass.click();
        await page.waitForURL("**/#/personal-learning/classes/program-1");
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Community digital confidence", exact: true, level: 1 }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/organizations/community/sites/center?tab=operations");

        await page.reload();
        await page.getByRole("heading", { name: "Site administration", exact: true }).waitFor();
        await page.getByRole("link", { name: "Enrollment operations", exact: true }).click();
        await page.waitForURL("**/#/enrollments?workspace=siteHome");
        await page.getByRole("link", { name: "Operations", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("link", { name: "Operations", exact: true }).waitFor();
        await page.goBack();
        await page.getByRole("heading", { name: "Site administration", exact: true }).waitFor();
        await page.getByRole("tab", { name: "Overview", exact: true }).click();
        await page.waitForURL("**/#/organizations/community/sites/center");
        await page.goto(origin + "/#/organizations/community/sites/center/launch?legacy=1");
        await page.getByRole("heading", { name: "Launch Studio", exact: true }).waitFor();
        await stages.getByRole("button", { name: "Establish", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Save site profile" }));
        assert.equal(await page.getByLabel(/Hosting organization/).inputValue(), "Example Church");
        assert.equal(await page.getByRole("checkbox", { name: "Adult Learning", exact: true }).isChecked(), true);
        await stages.getByRole("button", { name: "Introduce", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Record outreach preparation" }));
        await page.getByLabel(/Outreach plan name/).fill("Digital skills invitation");
        await page.getByLabel(/People to reach/).fill("Adult learners");
        for (let step = 0; step < 5; step++) {
          await page.getByRole("button", { name: "Next", exact: true }).click();
        }
        await page.getByRole("button", { name: "Generate example message" }).click();
        await page.getByRole("button", { name: "Save outreach materials" }).click();
        await page.getByRole("button", { name: "Review outreach materials" }).click();
        await verifySurface("launch-outreach");
        await page.getByRole("button", { name: "Prepare email campaign" }).click();
        assert.equal(await page.getByLabel("Campaign name").inputValue(), "Digital skills invitation");
        assert.match(await page.getByLabel("Message", { exact: true }).inputValue(), /Community Learning Center/);
        await page.getByLabel("Authorized audience").selectOption("Admitted applicants");
        await page.getByRole("button", { name: "Schedule campaign" }).click();
        await page.reload();
        await page.getByText("scheduled", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Record delivery results" }).click();
        await page.getByRole("button", { name: "All campaigns" }).click();
        await page.getByRole("table", { name: "Campaign directory" }).waitFor();
        await verifySurface("campaign-directory");
        await page.getByRole("button", { name: "Create campaign", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        await page.getByLabel("Campaign name").fill("Reference dashboard announcement");
        await page.getByLabel("Distribution channel").selectOption("dashboard");
        await page
          .getByRole("textbox", { name: /^Message\s*\(required\)$/ })
          .fill("A fictional community announcement.");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        // The announcement displays from today (Pacific) for two weeks so learners can see it now.
        const pacificDate = (offsetDays) =>
          new Intl.DateTimeFormat("sv-SE", { timeZone: "America/Los_Angeles" }).format(
            new Date(Date.now() + offsetDays * 86400000),
          );
        await page.getByLabel("First display date").fill(pacificDate(0));
        await page.getByLabel("Last display date").fill(pacificDate(14));
        await page.reload();
        assert.equal(await page.getByLabel("Last display date").inputValue(), pacificDate(14));
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Create campaign draft" }).click();
        await page.getByRole("heading", { name: "Campaign operations" }).waitFor();
        assert.equal(await page.getByLabel("Campaign name").inputValue(), "Reference dashboard announcement");
        await page.getByRole("button", { name: "Schedule campaign" }).click();
        const sitePersona = await page.evaluate(() => sessionStorage.getItem("brentwood-reference:persona"));
        await page.evaluate(() => sessionStorage.setItem("brentwood-reference:persona", "dashboard"));
        await page.goto(origin + "/#/");
        await page.reload();
        await page
          .getByRole("region", { name: "Recent announcements" })
          .getByText("Reference dashboard announcement", { exact: true })
          .waitFor();
        await page.goto(origin + "/#/notifications");
        await page.getByText("A fictional community announcement.", { exact: true }).first().waitFor();
        await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), sitePersona);
        await page.goto(origin + "/#/organizations/community/campaigns");
        await page.reload();
        await page.goto(origin + "/#/operations/school-years");
        await page.getByRole("button", { name: "Set up academic year" }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByLabel("Last instructional day").fill("2027-01-01");
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        await page.getByLabel("Last instructional day").fill("2028-06-05");
        await page.reload();
        assert.equal(await page.getByLabel("Last instructional day").inputValue(), "2028-06-05");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Confirm academic year" }).click();
        await page.getByRole("button", { name: "Edit academic year dates" }).waitFor();
        await page.getByText("June 5, 2028", { exact: true }).waitFor();

        await page.goto(origin + "/#/organizations/community/campaigns");
        await page.getByRole("table", { name: "Campaign directory" }).waitFor();
        await page.getByRole("button", { name: "Digital skills invitation", exact: true }).click();
        await page.getByRole("button", { name: "Retry failed deliveries" }).click();
        await page.reload();
        await page.getByRole("table", { name: "Delivery reconciliation" }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Retry failed deliveries" }).count(), 0);
        await page.goto(origin + "/#/organizations/community/sites/center/launch?legacy=1");
        await stages.getByRole("button", { name: "Introduce", exact: true }).click();
        await page.getByText("Materials reviewed", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Record outreach preparation" }).click();
        await stages.getByRole("button", { name: "Prepare", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Review Program Catalog", exact: true }));
        await page.getByRole("link", { name: "Open Program Catalog", exact: true }).click();
        await page.getByRole("button", { name: "Set up local program and class" }).click();
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("combobox", { name: /Local delivery method/ }).selectOption("both");
        await page.getByRole("spinbutton", { name: /Local class capacity/ }).fill("24");
        await page.getByRole("textbox", { name: "Local delivery notes" }).fill("Four-session workshop");
        await page.reload();
        assert.equal(
          await page.getByRole("textbox", { name: "Local delivery notes" }).inputValue(),
          "Four-session workshop",
        );
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Save local deployment" }).click();
        await page.reload();
        await page.getByText("Four-session workshop", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Configure local deployment" }).click();
        await page.getByRole("button", { name: "Return to Launch Studio" }).click();
        // The canonical return goes to conversational Launch Studio. Exercise the retained
        // operational authorization route explicitly instead of expecting legacy stages there.
        await page.waitForURL("**/#/organizations/community/sites/center/launch");
        await page.getByRole("link", { name: "Opening", exact: true }).click();
        await page.getByRole("link", { name: "Review operational authorization" }).click();
        await page.waitForURL("**/launch?legacy=1");
        await stages.getByRole("button", { name: "Prepare", exact: true }).click();
        await page.getByRole("button", { name: "Request content preparation" }).click();
        await page.getByRole("button", { name: "Observe example processing" }).click();
        await page.getByRole("button", { name: "Observe example result" }).click();
        await page.getByRole("button", { name: "Refresh operation status" }).click();
        await assertHeld(page.getByRole("button", { name: "Record example review" }));
        await page.getByRole("link", { name: "Open Safety & Readiness", exact: true }).click();
        await page.getByRole("button", { name: "Record checklist review" }).click();
        await page.goBack();
        await stages.getByRole("button", { name: "Prepare", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Review Facilities & Resources", exact: true }));
        await page.getByRole("textbox", { name: "Room or learning space" }).fill("Room A");
        await page.getByRole("spinbutton", { name: "Maximum occupancy" }).fill("24");
        await page.getByRole("combobox", { name: /^Internet access/ }).selectOption("yes");
        await page.getByRole("combobox", { name: /^Wi-Fi access/ }).selectOption("yes");
        await page.getByRole("spinbutton", { name: "Measured download speed (Mbps)" }).fill("100");
        await page.getByRole("spinbutton", { name: "Available learner devices" }).fill("24");
        await page.getByRole("combobox", { name: /^Step-free access/ }).selectOption("yes");
        await page.getByRole("combobox", { name: /^Accessible restroom/ }).selectOption("yes");
        await page.getByRole("button", { name: "Add device category" }).click();
        await page.getByRole("textbox", { name: "Device category 1" }).fill("Laptop");
        await page.getByRole("spinbutton", { name: "Device quantity 1" }).fill("24");
        await page.getByRole("button", { name: "Save facility plan" }).click();
        await page.getByRole("combobox", { name: "Learning space to edit" }).selectOption("new");
        await page.getByRole("textbox", { name: "Room or learning space" }).fill("Room B");
        await page.getByRole("spinbutton", { name: "Maximum occupancy" }).fill("30");
        await page.getByRole("combobox", { name: /^Internet access/ }).selectOption("yes");
        await page.getByRole("combobox", { name: /^Wi-Fi access/ }).selectOption("yes");
        await page.getByRole("spinbutton", { name: "Available learner devices" }).fill("30");
        await page.getByRole("combobox", { name: /^Step-free access/ }).selectOption("yes");
        await page.getByRole("combobox", { name: /^Accessible restroom/ }).selectOption("yes");
        await page.getByRole("button", { name: "Save facility plan" }).click();
        await page.getByRole("combobox", { name: /Dec 1 · Source evaluation space/ }).selectOption("room-1");
        for (const role of ["Site leader", "Lead instructor", "Registrar", "Room facilitator"]) {
          await page.getByRole("checkbox", { name: role, exact: true }).check();
        }
        await page.getByLabel(/^Digital evidence date/).fill("2026-12-09");
        await page.getByLabel(/^Digital evidence start time/).fill("14:30");
        await page.getByLabel(/^Digital evidence end time/).fill("15:30");
        await page.getByRole("checkbox", { name: "Confirm existing class dates, time, room and capacity" }).check();
        await page.getByRole("textbox", { name: "Schedule and capacity notes" }).fill("Reviewed existing sessions");
        await page.getByRole("combobox", { name: /^Pilot funding model/ }).selectOption("free");
        await page.getByRole("textbox", { name: /^Registration requirements/ }).fill("Complete learner registration");
        await page.getByRole("button", { name: "Save operational plan" }).click();
        const qualification = page.getByRole("region", { name: "Site readiness questionnaire" });
        for (const [sectionIndex, sectionTitle] of [
          "Facilities and access",
          "Technology and equipment",
          "Staffing and safeguarding",
          "Program and documentation",
        ].entries()) {
          await qualification.getByRole("heading", { name: sectionTitle, exact: true }).waitFor();
          const choices = qualification.getByRole("radio", { name: "Reported ready", exact: true });
          assert.equal(await choices.count(), 5);
          for (const choice of await choices.all()) await choice.click();
          if (sectionIndex < 3) await qualification.getByRole("button", { name: "Next", exact: true }).click();
        }
        await qualification.getByRole("button", { name: "Next", exact: true }).click();
        await qualification.getByRole("heading", { name: "Observations and follow-up", exact: true }).waitFor();
        await qualification
          .getByRole("textbox", { name: /Qualification observations and follow-up/ })
          .fill("Reference site evidence reviewed.");
        await page.getByRole("button", { name: "Save qualification draft" }).click();
        await page.getByRole("button", { name: "Review qualification assessment" }).click();
        await page.getByRole("button", { name: "Submit qualification assessment" }).click();
        await page
          .getByRole("textbox", { name: /^Qualification review note/ })
          .fill("Fictional evidence verified for this demonstration.");
        await page.getByRole("button", { name: "Record readiness recommendation" }).click();
        await page.getByText("Review ready", { exact: true }).waitFor();
        await page.reload();
        await stages.getByRole("button", { name: "Prepare", exact: true }).click();
        assert.equal(await page.getByRole("textbox", { name: "Room or learning space" }).inputValue(), "Room A");
        assert.equal(
          await page.getByRole("combobox", { name: /Dec 1 · Source evaluation space/ }).inputValue(),
          "room-1",
        );
        assert.equal(await page.getByLabel(/^Digital evidence date/).inputValue(), "2026-12-09");
        assert.equal(await page.getByLabel(/^Digital evidence start time/).inputValue(), "14:30");
        await page.getByText("Review ready", { exact: true }).waitFor();
        for (const title of [
          "Program Catalog",
          "Facilities & Resources",
          "Team & Responsibilities",
          "Schedules & Capacity",
          "Funding & Registration",
          "Safety & Readiness",
        ]) {
          await page.getByRole("button", { name: "Review " + title, exact: true }).click();
        }
        await page.getByRole("button", { name: "Record example review" }).click();
        await verifySurface("launch-operational-preparation");
        await stages.getByRole("button", { name: "Open", exact: true }).click();
        await page.getByRole("heading", { name: "Opening checklist", exact: true }).waitFor();
        await verifySurface("launch-opening-checklist");
        for (const [audience, label, check, submit] of [
          [
            "family",
            "Student application preparation",
            "Review application and required documents",
            "Submit family preparation",
          ],
          [
            "student",
            "Learning goals and course choices",
            "Review profile and approved course choices",
            "Submit learning preparation",
          ],
          [
            "staff",
            "Qualifications and preparation notes",
            "Review role responsibilities and qualification requirements",
            "Submit staff preparation",
          ],
        ]) {
          const onboardingPath = {
            family: "/family/onboarding",
            student: "/learning/onboarding",
            staff: "/teaching/onboarding",
          }[audience];
          await page.goto(origin + "/#" + onboardingPath);
          await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
          await page.getByRole("textbox", { name: label }).fill("Fictional " + audience + " preparation");
          await page.getByRole("button", { name: "Continue", exact: true }).click();
          await page.reload();
          await page.getByRole("checkbox", { name: check }).waitFor();
          await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
          const evidenceLabels = {
            family: [
              "Example guardian relationship record",
              "Example student application",
              "Example participation consent",
            ],
            student: ["Review my learner profile", "Request AI & Digital Skills"],
            staff: [
              "Example orientation completion",
              "Example teaching qualification",
              "Example safeguarding training record",
            ],
          }[audience];
          for (const evidence of evidenceLabels) await page.getByRole("checkbox", { name: evidence }).check();
          await page.getByRole("checkbox", { name: check }).check();
          await page.getByRole("button", { name: "Continue", exact: true }).click();
          await page.reload();
          await page.getByText("Fictional " + audience + " preparation", { exact: true }).waitFor();
          await page.getByRole("button", { name: submit }).click();
          await page.getByRole("dialog").getByRole("button", { name: "Confirm submission" }).click();
          await page.getByText("Preparation submitted", { exact: true }).waitFor();
          await verifySurface("launch-onboarding-" + audience);
        }
        await page.goto(origin + "/#/operations/onboarding/enrollment");
        await page
          .getByRole("textbox", { name: /^Family onboarding review note/ })
          .fill("Reference application evidence reviewed.");
        await page.getByRole("button", { name: "Accept family preparation" }).click();
        await page.goto(origin + "/#/operations/onboarding/staff");
        await page
          .getByRole("textbox", { name: /^Staff onboarding review note/ })
          .fill("Please clarify teaching experience.");
        await page.getByRole("button", { name: "Return staff preparation" }).click();
        await page.goto(origin + "/#/launch/staff");
        await page.getByText("Changes requested", { exact: true }).waitFor();
        await page.getByText("Please clarify teaching experience.", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/community/sites/center/launch?legacy=1");
        await stages.getByRole("button", { name: "Open", exact: true }).click();
        await page.getByRole("button", { name: "Open Website & Brand" }).click();
        const websiteSteps = page.getByRole("list", { name: "Website & Brand steps" });
        const wireframeChoices = page.getByRole("region", { name: "Website wireframe choices" });
        const wireframeCanvas = page.getByRole("region", { name: "Selected full-size grayscale wireframe" });
        await wireframeChoices.getByRole("radio").first().waitFor();
        assert.equal(await wireframeChoices.getByRole("radio").count(), 7);
        await wireframeCanvas.getByRole("img", { name: "community home desktop structural wireframe" }).waitFor();
        await wireframeCanvas.getByRole("combobox", { name: "Preview page structure" }).selectOption("about");
        await wireframeCanvas.getByText("Mobile", { exact: true }).click();
        assert.equal(await wireframeCanvas.getByRole("radio", { name: "Mobile", exact: true }).isChecked(), true);
        await wireframeCanvas.getByRole("img", { name: "community about mobile structural wireframe" }).waitFor();
        await wireframeCanvas.getByText("Desktop", { exact: true }).click();
        assert.equal(await wireframeCanvas.getByRole("radio", { name: "Desktop", exact: true }).isChecked(), true);
        await wireframeCanvas.getByRole("combobox", { name: "Preview page structure" }).selectOption("home");
        await verifySurface("website-wireframe-studio");
        await page.getByRole("radio", { name: "Modern Learning", exact: true }).check();
        await page.getByRole("combobox", { name: "Website template" }).selectOption("learning-program");
        await wireframeCanvas.getByRole("img", { name: "modern home desktop structural wireframe" }).waitFor();
        await websiteSteps.getByRole("button", { name: /^Brand Identity/ }).click();
        await page.getByRole("textbox", { name: /^Site identity/ }).waitFor();
        await websiteSteps.getByRole("button", { name: /^Content Consent/ }).click();
        await page.getByText("Site Story reuse permitted", { exact: true }).waitFor();
        await websiteSteps.getByRole("button", { name: /^Your Content/ }).click();
        const websitePages = page.getByRole("region", { name: "Website content pages" });
        await page.getByRole("textbox", { name: "Homepage headline" }).fill("Learn together");
        await websitePages.getByRole("radio", { name: "About us", exact: true }).check();
        await page.getByRole("textbox", { name: "Our vision" }).fill("Accessible education");
        await page.getByRole("button", { name: "Use Site Story suggestion" }).click();
        assert.equal(
          await page.getByRole("textbox", { name: "Community story" }).inputValue(),
          "Learning together in our neighborhood.",
        );
        await page.getByRole("button", { name: "Move Programs earlier" }).click();
        await page.getByRole("button", { name: "Hide About us page" }).click();
        await page.getByRole("button", { name: "Show About us page" }).click();
        await websitePages.getByRole("radio", { name: "Leadership", exact: true }).check();
        await page.getByRole("textbox", { name: "Leadership welcome" }).fill("Welcome from our team");
        await verifySurface("website-content-studio");
        await websiteSteps.getByRole("button", { name: /^Visual Identity/ }).click();
        await page.getByRole("radio", { name: "Oxford", exact: false }).check();
        await page.getByRole("combobox", { name: "Heading font" }).selectOption("georgia");
        await page.getByRole("combobox", { name: "Website logo" }).selectOption("mark");
        await page.getByRole("combobox", { name: "Homepage illustration" }).selectOption("site");
        await page
          .getByRole("textbox", { name: "Illustration alternative text" })
          .fill("Community center illustration");
        await page
          .getByRole("region", { name: "Live design preview" })
          .locator('[data-website-design="modern"][data-website-palette="oxford"]')
          .waitFor();
        await websiteSteps.getByRole("button", { name: /^Review & Finish/ }).click();
        await page.getByRole("button", { name: "Save website revision" }).click();
        const websitePreview = page.getByRole("region", { name: "Private preview" });
        await websitePreview.getByText("Learn together", { exact: true }).waitFor();
        const renderedSite = websitePreview.locator('[data-website-design="modern"][data-website-palette="oxford"]');
        await renderedSite.getByRole("img", { name: "Community center illustration" }).waitFor();
        await websitePreview.getByRole("combobox", { name: "Preview page" }).selectOption("about");
        await renderedSite.getByText("Learning together in our neighborhood.", { exact: true }).waitFor();
        await websitePreview.getByRole("combobox", { name: "Preview page" }).selectOption("leadership");
        await websitePreview.getByRole("combobox", { name: "Preview viewport" }).selectOption("mobile");
        await websitePreview.getByText("Welcome from our team", { exact: true }).waitFor();
        await websitePreview.getByRole("combobox", { name: "Preview page" }).selectOption("home");
        await page
          .getByRole("region", { name: "Private preview" })
          .getByText("Modern Learning", { exact: true })
          .waitFor();
        await page.getByRole("button", { name: "Approve revision" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Confirm", exact: true }).click();
        await page.getByRole("button", { name: "Publish approved revision" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Confirm", exact: true }).click();
        await verifySurface("website-brand");
        await page.getByRole("button", { name: "View published website" }).click();
        await page.getByRole("heading", { name: "Community Learning Center", exact: true, level: 1 }).waitFor();
        await assertHeld(page.getByRole("button", { name: "Registered for AI & Digital Skills" }));
        await page.reload();
        await page.getByRole("heading", { name: "Community Learning Center", exact: true, level: 1 }).waitFor();
        await verifySurface("published-website");
        await page.goto(origin + "/#/organizations/community/sites/center/launch?legacy=1");
        await stages.getByRole("button", { name: "Open", exact: true }).click();
        await assertHeld(page.getByRole("button", { name: "Enable enrollment" }));
        await page.getByLabel("Authorization reason").fill("Independent fictional operating review");
        await page.getByRole("button", { name: "Grant example operating authorization" }).click();
        await page.getByRole("button", { name: "Enable enrollment" }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Confirm enrollment activation" }).click();
        await page.goto(origin + "/#/website-preview/center");
        // The earlier journey already enrolled this participant. The website must not offer duplicate registration.
        await assertHeld(page.getByRole("button", { name: "Registered for AI & Digital Skills" }));
        await page.goto(origin + "/#/register/digital");
        await verifySurface("website-registration");
        await page.goto(origin + "/#/teaching/attendance");
        await page.getByRole("combobox", { name: "Attendance state" }).selectOption("Late");
        await page.getByRole("button", { name: "Actions for Jordan Lee on Dec 4, 2026" }).click();
        await page.getByRole("menuitem", { name: "Correct attendance" }).click();
        await page.getByRole("dialog", { name: "Correct daily attendance" }).waitFor();
        await verifySurface("daily-attendance-correction");
        await page.goto(origin + "/#/account/security/access");
        await page.getByRole("button", { name: "Forgot password" }).click();
        await page.getByRole("textbox", { name: "Account email" }).fill("alex@example.com");
        await page.getByRole("button", { name: "Send recovery link" }).click();
        await page.getByText("Recovery instructions requested.", { exact: true }).waitFor();
        await verifySurface("account-recovery");
        await page.goto(origin + "/#/facilitation/session");
        await page.getByRole("heading", { name: "Facilitator session", exact: true }).waitFor();
        await page.getByRole("textbox", { name: "Facilitator pairing code" }).fill("DEMO-ABCDE");
        await page.getByRole("button", { name: "Pair device" }).click();
        await page.getByRole("button", { name: "Recheck connection" }).click();
        await page.getByRole("textbox", { name: "Question" }).fill("Which source is reliable?");
        await page.getByRole("button", { name: "Release question" }).click();
        await verifySurface("facilitator-session");
        await page.getByRole("button", { name: "Open classroom display" }).click();
        await page.reload();
        await page.getByRole("button", { name: "Activate display" }).click();
        await page.getByRole("heading", { name: "Which source is reliable?", exact: true }).waitFor();
        await verifySurface("classroom-display", false);
        assert.equal(await page.getByRole("button", { name: "Sign out", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Return to facilitator" }).click();
        await page.getByRole("heading", { name: "Facilitator session", exact: true }).waitFor();
        await page.getByRole("button", { name: "Close question" }).click();
        await page.getByRole("button", { name: "Observe expiry" }).click();
        await page.getByRole("button", { name: "Open classroom display" }).click();
        await page.getByRole("button", { name: "Activate display" }).click();
        await page.getByText("Waiting for your facilitator to release a question.").waitFor();
        assert.equal(await page.getByText("DEMO-ABCDE", { exact: true }).count(), 0);
        await page.goto(origin + "/#/teaching");
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.getByRole("link", { name: "Messages", exact: true }).click();
        await page.getByRole("link", { name: "My Teaching", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("link", { name: "My Teaching", exact: true }).waitFor();
        await page.goto(origin + "/#/unknown-reference-route");
        await page.getByRole("button", { name: "Return to workspace home" }).click();
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        await page.goto(origin + "/#/learning/student-care");
        await page.getByRole("button", { name: "Request learning support" }).click();
        await page.goto(origin + "/#/student-services");
        await page.getByRole("button", { name: "Mark support request reviewed" }).click();
        await page.goto(origin + "/#/learning/student-care");
        await page.getByText("Reviewed by staff", { exact: true }).waitFor();
        await verifySurface("student-care-reviewed");
        await page.goto(origin + "/#/operations/workflows");
        await page.getByRole("button", { name: "Review support workflow" }).click();
        await page.getByRole("heading", { name: "Student services", exact: true }).waitFor();
        await page.goto(origin + "/#/learning/classes/digital");
        for (const lesson of [
          "Introduction to AI",
          "Working with AI",
          "Digital productivity",
          "Putting it into practice",
        ]) {
          await page.getByRole("button", { name: "Open " + lesson, exact: true }).click();
          await page.getByRole("heading", { name: lesson, exact: true, level: 2 }).waitFor();
          const complete = page.getByRole("button", { name: "Mark activity complete", exact: true });
          if (await complete.count()) await complete.click();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        }
        assert.equal(
          await page.getByRole("progressbar", { name: "Class progress" }).getAttribute("aria-valuenow"),
          "4",
        );
        await page.goto(origin + "/#/completion");
        await page.getByRole("button", { name: "Confirm noncredit completion" }).click();
        await page.getByRole("button", { name: "Issue completion achievement" }).click();
        await page.reload();
        await page.getByRole("table", { name: "Achievement issuance history" }).waitFor();
        // The completion workspace has an explicit transition to the learner's wallet.
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page.getByText("Noncredit workshop completion", { exact: true }).waitFor();
        await verifySurface("confirmed-completion");
        await page.goto(origin + "/#/completion");
        await page.getByLabel("Credential responsibility").selectOption("reference-author");
        await page.getByLabel("Credential title").fill("Digital skills badge");
        await page.getByLabel("Credential type").selectOption("digital_badge");
        await page.getByRole("button", { name: "Create credential draft" }).click();
        await assertHeld(page.getByRole("button", { name: "Approve and publish Digital skills badge" }));
        await page.getByLabel("Credential responsibility").selectOption("reference-approver");
        await page.getByRole("button", { name: "Approve and publish Digital skills badge" }).click();
        await page.getByLabel("Credential version to issue").selectOption("definition-1-1");
        await page.getByLabel("Credential responsibility").selectOption("reference-issuer");
        await page.getByRole("button", { name: "Issue completion achievement" }).click();
        // The completion workspace has an explicit transition to the learner's wallet.
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page
          .locator("[data-credential-card]")
          .getByRole("link", { name: "Digital skills badge", exact: true })
          .waitFor();
        await page.goto(origin + "/#/completion");
        await page.getByLabel("Credential responsibility").selectOption("reference-revoker");
        await page.getByLabel("Revocation reason").fill("Issuer correction");
        await page.getByRole("button", { name: "Revoke award 2" }).click();
        // The completion workspace has an explicit transition to the learner's wallet.
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page
          .locator("[data-credential-card]")
          .filter({ hasText: "Digital skills badge" })
          .getByText("Revoked")
          .waitFor();

        await page.getByRole("button", { name: "Account menu" }).click();
        await page.getByRole("menuitem", { name: "Sign out", exact: true }).click();
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        await page.goto(origin + "/#/teaching");
        await page.getByRole("heading", { name: "Sign in to Becomuna" }).waitFor();
        await page.getByLabel("Account", { exact: true }).selectOption("teaching");
        await page.getByLabel("Access code").fill("000000");
        await page.getByRole("button", { name: "Sign in", exact: true }).click();
        await page.getByRole("heading", { name: /^Welcome,/, level: 1 }).waitFor();
        assert.equal(await page.getByRole("link", { name: "My practice", exact: true }).count(), 0);
        await page.goto(origin + "/#/organizations/community/sites/center/faculty");
        await page.getByRole("button", { name: "Invite independent faculty" }).click();
        async function completeIntake(dialogTitle, noteLabel, note, checks) {
          const dialog = page.getByRole("dialog", { name: dialogTitle });
          const next = dialog.getByRole("button", { name: "Review details", exact: true });
          await assertHeld(next);
          await dialog.getByRole("textbox", { name: noteLabel }).fill(note);
          for (const check of checks) await dialog.getByRole("checkbox", { name: check }).check();
          assert.equal(await next.isDisabled(), false);
          await next.click();
        }
        await completeIntake(
          "Faculty invitation",
          "Selection and interview notes",
          "Fictional interview and qualification review",
          ["Review role and delivery needs", "Review candidate qualifications", "Review interview and references"],
        );
        await page.getByRole("button", { name: "Send faculty invitation" }).click();
        await page.getByRole("button", { name: "Review recruitment record" }).click();
        await page.getByText("Fictional interview and qualification review", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Close record" }).click();
        await page.getByRole("button", { name: "Open educator view" }).click();
        await page.getByRole("button", { name: "Review faculty invitation" }).click();
        await completeIntake("Faculty onboarding", "Orientation and availability notes", "Fictional orientation plan", [
          "Review faculty responsibilities",
          "Acknowledge orientation and safeguarding requirements",
        ]);
        await page.getByRole("button", { name: "Accept faculty invitation" }).click();
        await verifySurface("independent-educator-affiliations");
        await page.goto(origin + "/#/teaching/practice");
        await page.getByRole("heading", { name: "My practice", exact: true }).waitFor();
        await page.getByRole("heading", { name: "Next steps", exact: true }).waitFor();
        assert.equal(await page.locator(".can-dashboard-shortcuts").count(), 0);
        await verifySurface("independent-educator-practice");
        await page.goto(origin + "/#/teaching/curriculum");
        await page.getByRole("link", { name: "AI for Small Business", exact: true }).click();
        await page.getByRole("button", { name: "Approve saved draft" }).click();
        await page.getByRole("button", { name: "Publish saved curriculum" }).click();
        await page.getByText("Published version 1", { exact: true }).waitFor();
        await verifySurface("independent-educator-curriculum");
        await page.goto(origin + "/#/teaching/offerings");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /^Capacity/ }).fill("0");
        await assertHeld(page.getByRole("button", { name: "Continue", exact: true }));
        await page.getByRole("spinbutton", { name: /^Capacity/ }).fill("20");
        await page.reload();
        assert.equal(await page.getByRole("spinbutton", { name: /^Capacity/ }).inputValue(), "20");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Submit class proposal" }).click();
        await page.getByRole("button", { name: "Open site review" }).click();
        await page.getByRole("button", { name: "Approve class proposal" }).click();
        await page.getByRole("button", { name: "Open educator offerings" }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.reload();
        await page.getByRole("button", { name: "Open published class" }).click();
        await verifySurface("independent-educator-class");
        await page.goto(origin + "/#/website-preview/center");
        await page.getByRole("button", { name: "Register for AI for Small Business", exact: true }).click();
        await page.getByRole("heading", { name: "AI for Small Business", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        await page.getByRole("heading", { name: "Registration confirmed", exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        await page.getByRole("button", { name: "Open my class", exact: true }).click();
        await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
        await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "AI for Small Business", exact: true, level: 1 }).waitFor();
        await page.goto(origin + "/#/learning");
        await page.getByRole("main").getByRole("link", { name: "AI for Small Business", exact: true }).waitFor();
        await verifySurface("independent-learner-portfolio");
        await page.goto(origin + "/#/website-preview/center");
        await assertHeld(page.getByRole("button", { name: "Registered for AI for Small Business", exact: true }));
        await verifySurface("website-independent-educator-registration");
        // A second, paid class under accepted revenue-share terms: simulated payment, site settlement and
        // educator earnings readback, alongside the free class above.
        const paidClass = "AI for Small Business · Evening cohort";
        const priorPersona = await page.evaluate(() => sessionStorage.getItem("brentwood-reference:persona"));
        await page.goto(origin + "/#/organizations/community/sites/center/faculty-agreements");
        await page.getByRole("button", { name: "Send agreement offer", exact: true }).click();
        await page.getByText("An offered agreement is awaiting educator acceptance.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Open educator agreements", exact: true }).click();
        await page.getByRole("button", { name: "Review and accept", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Accept faculty agreement" })
          .getByRole("button", { name: "Accept agreement", exact: true })
          .click();
        await page.getByRole("row", { name: /30% of collected tuition to the site.*Current/ }).waitFor();
        await page.goto(origin + "/#/teaching/offerings");
        await page.getByRole("textbox", { name: /Class title/ }).fill(paidClass);
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("spinbutton", { name: /^Tuition/ }).fill("40");
        await page.getByRole("button", { name: "Continue", exact: true }).click();
        await page.getByRole("button", { name: "Submit class proposal" }).click();
        await page.getByRole("button", { name: "Open site review" }).click();
        await page.getByRole("button", { name: paidClass, exact: true }).click();
        await page.getByRole("button", { name: "Approve class proposal" }).click();
        await page.getByRole("button", { name: "Open educator offerings" }).click();
        await page.getByRole("button", { name: paidClass, exact: true }).click();
        await page.getByRole("button", { name: "Publish class", exact: true }).click();
        await page.getByRole("row", { name: new RegExp(paidClass + ".*\\$40.*published") }).waitFor();
        await page.goto(origin + "/#/website-preview/center");
        await page.getByRole("button", { name: "Register for " + paidClass, exact: true }).click();
        await page.getByRole("button", { name: "Review simulated payment", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm simulated tuition payment" })
          .getByRole("button", { name: "Simulate payment", exact: true })
          .click();
        await page.getByRole("heading", { name: "Registration confirmed", exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/earnings");
        const ledger = page.getByRole("table", { name: /Simulated payment ledger/ });
        await ledger
          .getByRole("row", { name: new RegExp(paidClass + ".*\\$12\\.00.*\\$28\\.00.*Collected") })
          .waitFor();
        await page.goto(origin + "/#/organizations/community/sites/center/faculty-agreements");
        await page.getByRole("button", { name: "Review settlement", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm simulated settlement" })
          .getByRole("button", { name: "Record simulated settlement", exact: true })
          .click();
        await page.goto(origin + "/#/teaching/earnings");
        await page.reload();
        await ledger.getByRole("row", { name: new RegExp(paidClass + ".*Settled \\(simulated\\)") }).waitFor();
        // Journey 13: a sponsored fellowship published by the network, applied for by the educator, endorsed and
        // deployed to the published class above by the site, then funded, claimed and reconciled.
        const fellowship = "Community digital skills fellowship";
        const fellowshipRow = "Marcus Johnson, " + fellowship;
        const openApplication = async () => {
          await page.getByRole("button", { name: "Actions for " + fellowshipRow, exact: true }).click();
          await page.getByRole("menuitem", { name: "View application" }).click();
        };
        await page.goto(origin + "/#/intelligence/opportunities");
        await page.getByRole("button", { name: fellowship, exact: true }).click();
        await page.getByRole("button", { name: "Publish opportunity", exact: true }).click();
        await page.getByRole("button", { name: "Distribute to selected site", exact: true }).click();
        await page
          .getByRole("row", { name: new RegExp(fellowship + ".*Published.*Community Learning Center") })
          .waitFor();
        await page.goto(origin + "/#/operations/opportunities");
        await page.getByRole("button", { name: fellowship, exact: true }).click();
        await page.getByRole("button", { name: "Nominate educator", exact: true }).click();
        await page.getByRole("button", { name: "Open educator application", exact: true }).click();
        await page.getByRole("button", { name: "Accept nomination", exact: true }).click();
        await page
          .getByRole("textbox", { name: /Experience and proposed community impact/ })
          .fill("Eight years teaching adult digital literacy; proposing an evening small business cohort.");
        await page.getByRole("button", { name: "Submit local application", exact: true }).click();
        await page.getByText("Awaiting review", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Open coordinator workspace", exact: true }).click();
        await openApplication();
        await page
          .getByRole("textbox", { name: /Local assessment and endorsement/ })
          .fill("Strong local fit; evening space available.");
        await page.getByRole("button", { name: "Endorse candidate", exact: true }).click();
        await page.getByRole("button", { name: "Simulate selection", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Record selection outcome" })
          .getByRole("button", { name: "Confirm simulation", exact: true })
          .click();
        await page.getByRole("combobox", { name: "Published class for deployment" }).selectOption({ label: paidClass });
        await page.getByRole("button", { name: "Record deployment", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Record simulated deployment" })
          .getByRole("button", { name: "Confirm simulation", exact: true })
          .click();
        await page
          .getByRole("row", { name: new RegExp("Marcus Johnson.*Deployed \\(simulated\\).*" + paidClass) })
          .waitFor();
        await page.getByText("No award has been recorded for this deployment.", { exact: true }).waitFor();
        await page.goto(origin + "/#/intelligence/opportunities");
        await openApplication();
        await page.getByRole("textbox", { name: "Award amount (USD)" }).fill("1500");
        await page
          .getByRole("textbox", { name: "Award decision evidence" })
          .fill("Fellowship committee decision (fictional).");
        await page.getByRole("button", { name: "Record simulated funding award", exact: true }).click();
        await page.getByText("Award 1 · Community Skills Fund", { exact: true }).waitFor();
        await page.goto(origin + "/#/operations/opportunities");
        await openApplication();
        await page.getByRole("textbox", { name: "Claim amount (USD)" }).fill("600");
        await page
          .getByRole("textbox", { name: "Expense evidence" })
          .fill("Instructor stipend, weeks 1 to 4 (fictional).");
        await page.getByRole("button", { name: "Submit funding claim", exact: true }).click();
        await page.getByText("Unreconciled", { exact: true }).waitFor();
        await page.goto(origin + "/#/intelligence/opportunities");
        await page.reload();
        await openApplication();
        await page.getByRole("button", { name: "Reconcile simulated disbursement for claim 1", exact: true }).click();
        await page.getByText("Reconciled (simulated)", { exact: true }).waitFor();
        await page.goto(origin + "/#/intelligence/funding");
        await page.getByRole("row", { name: /Community Learning Center.*\$1,500.*\$600.*\$600/ }).waitFor();
        await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), priorPersona);
        await page.goto(origin + "/#/website-preview/center");
        await page.reload();
        await page.goto(origin + "/#/people/independent-educator");
        await page.getByRole("heading", { name: "Marcus Johnson", exact: true }).waitFor();
        await page.getByRole("region", { name: "Professional services", exact: true }).waitFor();
        await verifySurface("independent-educator-profile");
        await page.goto(origin + "/#/people/teacher");
        await page.getByRole("heading", { name: "Jordan M. Williams", exact: true }).waitFor();
        const teachingProfile = page.getByRole("region", { name: "Current teaching", exact: true });
        await teachingProfile.getByText("Working with AI", { exact: true }).waitFor();
        await page
          .getByRole("region", { name: "Background and qualifications" })
          .getByText("Teaching approach")
          .waitFor();
        await page.getByRole("region", { name: "Areas of expertise" }).waitFor();
        assert.equal(await page.getByText("AI for Small Business", { exact: true }).count(), 0);
        await page.goto(origin + "/#/people/record/teacher");
        await page.getByRole("heading", { name: "Jordan M. Williams", exact: true }).waitFor();
        await page
          .getByRole("region", { name: "Current teaching", exact: true })
          .getByText("Working with AI")
          .waitFor();
        // Entity names remain native links; hover and keyboard focus disclose the underline.
        await page.goto(origin + "/#/organizations/community/people");
        await page
          .getByRole("main")
          .getByRole("searchbox", { name: /search/i })
          .fill("Alex");
        const learnerLink = page.getByRole("main").getByRole("link", { name: "Alex Morgan", exact: true });
        assert.equal(await learnerLink.getAttribute("href"), "#/people/record/alex");
        // The photo opens the same record through that one link.
        assert.equal(
          await learnerLink.evaluate((link) => {
            const photo = link.closest("th").querySelector("img, [data-avatar], span").getBoundingClientRect();
            return document.elementFromPoint(photo.x + photo.width / 2, photo.y + photo.height / 2) === link;
          }),
          true,
        );
        await page.mouse.move(0, 0);
        assert.equal(await learnerLink.evaluate((element) => getComputedStyle(element).textDecorationLine), "none");
        await learnerLink.hover();
        assert.equal(
          await learnerLink.evaluate((element) => getComputedStyle(element).textDecorationLine),
          "underline",
        );
        await page.mouse.move(0, 0);
        await page.keyboard.press("Tab");
        await learnerLink.focus();
        assert.equal(
          await learnerLink.evaluate((element) => getComputedStyle(element).textDecorationLine),
          "underline",
        );
        await learnerLink.click();
        await page.getByRole("heading", { name: "Alex Morgan", exact: true, level: 1 }).waitFor();
        await page
          .getByRole("region", { name: "Teaching and learning portfolio" })
          .getByRole("link", { name: "AI & Digital Skills" })
          .waitFor();
        await page.reload();
        await page.getByRole("heading", { name: "Alex Morgan", exact: true, level: 1 }).waitFor();
        await page.getByRole("main").getByRole("link", { name: "People", exact: true }).click();
        assert.equal(
          await page
            .getByRole("main")
            .getByRole("searchbox", { name: /search/i })
            .inputValue(),
          "Alex",
        );
        await page
          .getByRole("main")
          .getByRole("searchbox", { name: /search/i })
          .fill("");
        await page.goto(origin + "/#/classes/digital?tab=roster");
        await page.getByRole("tab", { name: "Roster", exact: true }).waitFor();
        await page.getByRole("tabpanel").getByRole("link", { name: "Alex Morgan", exact: true }).click();
        await page.getByRole("main").getByRole("link", { name: "Class roster", exact: true }).click();
        await page.getByRole("tab", { name: "Roster", exact: true }).waitFor();
        assert.equal(
          await page.getByRole("tab", { name: "Roster", exact: true }).getAttribute("aria-selected"),
          "true",
        );
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/people/record/alex");
        await page.getByText("This person profile is unavailable in your workspace.").waitFor();
        await page.goto(origin + "/#/teaching");
        await page.goto(origin + "/#/people/record/alex");
        await page.getByRole("heading", { name: "Alex Morgan", exact: true, level: 1 }).waitFor();
        await page.getByRole("link", { name: "AI & Digital Skills", exact: true }).click();
        await page.waitForURL("**/#/teaching/classes/**");
        // A shared report route must preserve the home persona rather than redirecting to an executive scope.
        for (const [home, scope] of [
          ["/", "Alex Morgan · own learning"],
          ["/family", "Morgan family · authorized students"],
          ["/teaching", "Assigned teaching portfolio"],
          ["/teaching/practice", "Independent educator · own offerings"],
          ["/facilitation", "Assigned physical room"],
          ["/registrar", "· pilot enrollment"],
          ["/site-overview", "· local learning"],
          ["/platform/accounts", "Reference role-grant registry"],
        ]) {
          await page.goto(origin + "/#" + home);
          await page.locator(".can-home-hero").waitFor();
          if (home === "/") {
            await page.goto(origin + "/#/workspace/reporting");
          } else if (home === "/teaching") {
            await page.getByRole("link", { name: "Explore instructional reporting", exact: true }).click();
          } else {
            await page.getByRole("link", { name: "View reporting", exact: true }).click();
          }
          await page.getByRole("heading", { name: "Reporting & Intelligence", exact: true }).waitFor();
          // The shared page header no longer renders decorative eyebrows. Verify actual visible scope instead.
          await page.getByRole("main").locator("header").getByText(scope, { exact: false }).first().waitFor();
        }
        // National initiative: registration, learning, persistence and executive reconciliation.
        await page.goto(origin + "/#/register/demo-leadership");
        await page.getByRole("heading", { name: "National Leadership Initiative", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        await page.getByRole("button", { name: "Open my class", exact: true }).click();
        for (const lesson of ["Leadership foundations", "Community engagement", "Knowledge review"]) {
          await page.getByRole("button", { name: "Open " + lesson, exact: true }).click();
          await page.getByRole("heading", { name: lesson, exact: true, level: 2 }).waitFor();
          await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        }
        await page.reload();
        await page.getByRole("heading", { name: "National Leadership Initiative", exact: true, level: 1 }).waitFor();
        assert.equal(
          await page.getByRole("progressbar", { name: "Class progress" }).getAttribute("aria-valuenow"),
          "3",
        );
        await page.goto(origin + "/#/learning");
        await page.getByRole("button", { name: "Open class National Leadership Initiative" }).waitFor();
        await page.goto(origin + "/#/completion/demo-leadership");
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await page.goto(origin + "/#/learning/classes/demo-leadership?lesson=knowledge-review&tab=overview");
        const assessment = page.getByRole("region", { name: "Leadership knowledge assessment" });
        await assessment.getByRole("radio", { name: "Assume every community has identical needs" }).click();
        await assessment.getByRole("button", { name: "Review submission" }).click();
        await assessment.getByRole("button", { name: "Submit knowledge assessment" }).click();
        await page.getByText("Review the material and try again.", { exact: true }).waitFor();
        await assessment.getByRole("button", { name: "Edit responses" }).click();
        await assessment.getByRole("radio", { name: "Listen to participants and evaluate evidence" }).click();
        await assessment.getByRole("button", { name: "Review submission" }).click();
        await assessment.getByRole("button", { name: "Submit knowledge assessment" }).click();
        await page.getByText("Knowledge assessment passed.", { exact: true }).waitFor();
        await page.goto(origin + "/#/completion/demo-leadership");
        await page.getByRole("button", { name: "Confirm noncredit completion" }).click();
        await page.getByRole("button", { name: "Issue completion achievement" }).click();
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page.getByText("National leadership training completion", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("National leadership training completion", { exact: true }).waitFor();
        await page.goto(origin + "/#/intelligence");
        await expectMetric(
          page.getByRole("region", { name: "Current participation" }),
          "National initiative completions",
          2,
        );
        // Participation workshops intentionally do not expose academic progress controls.
        await page.goto(origin + "/#/register/demo-finance");
        await page.getByRole("heading", { name: "Financial Wellness", exact: true, level: 1 }).waitFor();
        await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        await page.getByRole("button", { name: "Open my class", exact: true }).click();
        await page.getByRole("heading", { name: "Financial Wellness", exact: true, level: 1 }).waitFor();
        await page
          .getByText("No assignments or grades are required. Attend the sessions that interest you.", { exact: true })
          .waitFor();
        assert.equal(await page.getByRole("progressbar", { name: "Class progress" }).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Mark activity complete", exact: true }).count(), 0);
        await page.getByRole("tab", { name: "Sessions", exact: true }).click();
        await page.getByText("Saving", { exact: true }).waitFor();
        await page.reload();
        await page
          .getByText("No assignments or grades are required. Attend the sessions that interest you.", { exact: true })
          .waitFor();
        // Structured adult learning still retains individual lesson context and reconciles learner and registrar projections.
        for (const [id, title, lesson, slug] of [
          ["demo-community", "Community Health Education", "Community resources", "community-resources"],
          ["demo-technology", "Technology for Older Adults", "Email", "email"],
        ]) {
          await page.goto(origin + "/#/register/" + id);
          await page.getByRole("heading", { name: title, exact: true, level: 1 }).waitFor();
          await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
          await page.getByRole("button", { name: "Open my class", exact: true }).click();
          await page.getByRole("button", { name: "Open " + lesson, exact: true }).click();
          await page.waitForURL("**/learning/classes/" + id + "?lesson=" + slug + "&tab=overview");
          await page.reload();
          await page.getByRole("heading", { name: lesson, exact: true, level: 2 }).waitFor();
          await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
          await page.reload();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
          await page.goto(origin + "/#/learning");
          await page.getByRole("button", { name: "Open class " + title }).waitFor();
        }
        await page.goto(origin + "/#/workspace/reporting");
        await expectMetric(page.getByRole("main"), "Learning activities completed", 9);
        await page.goto(origin + "/#/enrollments");
        await page.getByRole("tab", { name: "Placements", exact: true }).click();
        await page.getByText("Financial Wellness", { exact: true }).first().waitFor();
        await page.getByText("Technology for Older Adults", { exact: true }).first().waitFor();
        // Community University is outside this registrar's Community Learning Center scope.
        assert.equal(await page.getByText("Community Health Education", { exact: true }).count(), 0);
        for (const id of ["demo-after-school", "demo-secondary", "demo-ministry"]) {
          await page.goto(origin + "/#/register/" + id);
          assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        }
        // Guardian consent is a prerequisite, not an enrollment.
        await page.goto(origin + "/#/register/demo-after-school");
        await page.getByRole("button", { name: "Open guardian registration" }).click();
        await page.getByRole("button", { name: "Review guardian consent" }).click();
        await completeIntake("Guardian registration", "Participation notes", "Fictional family participation plan", [
          "Confirm guardian relationship",
          "Review participation and safeguarding requirements",
        ]);
        await page.getByRole("button", { name: "Give consent and submit application" }).click();
        await page.getByText("Awaiting registrar review", { exact: true }).first().waitFor();
        await page.reload();
        await page.getByText("Awaiting registrar review", { exact: true }).first().waitFor();
        await page.goto(origin + "/#/enrollments");
        await page.getByRole("button", { name: "Alex Morgan", exact: true }).click();
        await page.getByText("Fictional family participation plan", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Approve after-school placement" }).click();
        await page.getByRole("tab", { name: "Placements", exact: true }).click();
        await page.getByText("After-School Learning", { exact: true }).first().waitFor();
        // My Learning is persona-neutral: establish the learner workspace after registrar approval.
        await page.goto(origin + "/#/");
        await page.getByRole("main").waitFor();
        await page.goto(origin + "/#/learning");
        await page.getByRole("button", { name: "Open class After-School Learning" }).click();
        await page.getByRole("heading", { name: "After-School Learning", exact: true, level: 1 }).waitFor();
        // Institutional applications stay separated from local and other institutional queues.
        for (const [id, title] of [
          ["demo-ministry", "Ministry & Theology Certificate"],
          ["demo-secondary", "Secondary Academy"],
        ]) {
          await page.goto(origin + "/#/register/" + id);
          await page.getByRole("heading", { name: title, exact: true, level: 1 }).waitFor();
          await page.getByRole("button", { name: "Start admission application" }).click();
          await completeIntake(
            "Admission application",
            id === "demo-ministry" ? "Learning goals" : "Academic preparation notes",
            "Fictional application for " + title,
            id === "demo-ministry"
              ? ["Review certificate program requirements", "Confirm availability for the program"]
              : ["Review academic entry requirements", "Review required academic records"],
          );
          await page.reload();
          await page.getByRole("button", { name: "Start admission application" }).click();
          await page.getByRole("button", { name: "Submit admission application" }).click();
          await page.getByRole("heading", { name: "Application submitted", exact: true }).waitFor();
          assert.equal(await page.getByRole("button", { name: "Open institutional admissions" }).count(), 0);
          await page.goto(origin + "/#/enrollments/" + id);
          await page.getByRole("button", { name: "Alex Morgan", exact: true }).click();
          await page.getByText("Fictional application for " + title, { exact: true }).waitFor();
          await page.getByRole("button", { name: "Approve institutional admission" }).click();
          await page.getByRole("tab", { name: "Placements", exact: true }).click();
          await page.getByText(title, { exact: true }).first().waitFor();
          await page.reload();
          await page.goto(origin + "/#/");
          await page.getByRole("main").waitFor();
          await page.goto(origin + "/#/learning");
          await page.getByRole("button", { name: "Open class " + title }).waitFor();
        }
        await page.goto(origin + "/#/organizations/national-denomination");
        await page.getByRole("link", { name: "Regional distribution", exact: true }).click();
        await page.getByRole("button", { name: "Release published curriculum to region" }).click();
        await page.getByRole("link", { name: "Local congregation", exact: true }).click();
        // The platform administers seeded network organization records; the local site workspace runs delivery.
        await switchWorkspace(/Platform administrator/);
        await page.waitForURL("**/#/platform/accounts");
        await page.goto(origin + "/#/organizations/local-congregation?tab=sites");
        await page.getByRole("button", { name: "Add site", exact: true }).click();
        const localSite = page.getByRole("dialog", { name: "Add site" });
        await localSite.getByLabel("Site name").fill("Local Congregation Learning Hall");
        await localSite.getByRole("button", { name: "Add site", exact: true }).click();
        await page.waitForURL("**/#/organizations/local-congregation/sites/site-1");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        const localInvite = page.getByRole("dialog", { name: "Invite staff" });
        await localInvite.getByRole("textbox", { name: "Full name" }).fill("Riley Facilitator");
        await localInvite.getByRole("textbox", { name: "Email address" }).fill("riley@congregation.example.org");
        await localInvite.getByRole("combobox", { name: "Role" }).selectOption("Room facilitator");
        await localInvite.getByRole("button", { name: "Send invitation", exact: true }).click();
        await page.goto(origin + "/#/organizations/local-congregation");
        await page.getByRole("link", { name: "People directory", exact: true }).click();
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await page.getByRole("button", { name: "Actions for Riley Facilitator", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await page.getByRole("row", { name: /Riley Facilitator.*Room facilitator.*Active/ }).waitFor();
        await page.reload();
        await page.getByRole("row", { name: /Riley Facilitator.*Room facilitator.*Active/ }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/organizations/local-congregation");
        await page.getByRole("link", { name: "Open local deployment", exact: true }).click();
        await page.getByRole("button", { name: "Adopt regional curriculum" }).click();
        await page.getByRole("button", { name: "Pin local version to class" }).click();
        await page.reload();
        await assertHeld(page.getByRole("button", { name: "Pin local version to class" }));
        assert.equal(
          await page.getByRole("button", { name: "Open local registration", exact: true }).isDisabled(),
          true,
        );
        assert.equal(await page.getByLabel("Local session attendance · Alex Morgan").isDisabled(), true);
        assert.equal(await page.getByLabel("Local assessment points · Alex Morgan").isDisabled(), true);
        await page.goto(origin + "/#/classes/network-local");
        await page
          .getByRole("heading", { name: "AI & Digital Skills · Local Congregation", exact: true, level: 1 })
          .waitFor();
        await page.getByText("Version 2", { exact: true }).first().waitFor();
        assert.equal(await page.getByRole("link", { name: "Open registration", exact: true }).count(), 0);
        await page.goto(origin + "/#/register/network-local");
        assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Delivery site", { exact: true }).selectOption("site-1");
        await page.getByLabel("Class capacity", { exact: true }).fill("7");
        await page.getByRole("button", { name: "Confirm local delivery readiness", exact: true }).click();
        await page.getByText("Local Congregation Learning Hall · Confirmed", { exact: true }).first().waitFor();
        await page.getByText("Not assigned", { exact: true }).waitFor();
        await page.reload();
        await assertHeld(page.getByRole("button", { name: "Confirm local delivery readiness" }));
        await page.goto(origin + "/#/register/network-local");
        assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Facilitator", { exact: true }).selectOption("staff-1");
        await page.getByRole("button", { name: "Assign facilitator", exact: true }).click();
        await page.getByText("Riley Facilitator", { exact: true }).first().waitFor();
        await page.getByText("0 / 7", { exact: true }).waitFor({ state: "attached" });
        await page.reload();
        await page.getByText("Riley Facilitator", { exact: true }).first().waitFor();
        await page.getByLabel("Facilitator", { exact: true }).selectOption("staff-1");
        await assertHeld(page.getByRole("button", { name: "Assign facilitator", exact: true }));
        await assertHeld(page.getByRole("button", { name: "Confirm local delivery readiness" }));
        await page.goto(origin + "/#/register/network-local");
        assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        await page.goto(origin + "/#/deployments/network-local");
        await verifySurface("distributed-class-ready");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("distributed-class-ready-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Open local registration", exact: true }).click();
        // The interaction contract reports the applied command and the workspaces it changed.
        await page
          .getByRole("status")
          .filter({
            hasText: "Local registration opened. Updated discovery, registration, registrar and intelligence.",
          })
          .waitFor();
        await page.reload();
        await page.getByRole("button", { name: "Close local registration", exact: true }).waitFor();
        // A second, newly created learner joins the distributed Class through assisted registration.
        await page.getByRole("button", { name: "Register a learner", exact: true }).click();
        const assistLocal = page.getByRole("dialog", { name: "Register a learner" });
        await assistLocal.getByLabel("First name").fill("Sam");
        await assistLocal.getByLabel("Last name").fill("Okoye");
        await assistLocal.getByLabel("Learner email").fill("sam.okoye@congregation.example.org");
        await assistLocal.getByRole("button", { name: "Register learner", exact: true }).click();
        await page.getByLabel("Local session attendance · Sam Okoye").waitFor();
        await page.goto(origin + "/#/classes/network-local");
        await page.getByRole("link", { name: "View registration", exact: true }).click();
        await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        await page.getByRole("button", { name: "Open my class" }).click();
        await page.getByRole("heading", { name: "Revised introduction", exact: true, level: 2 }).waitFor();
        await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
        await page.reload();
        assert.equal(
          await page.getByRole("progressbar", { name: "Class progress" }).getAttribute("aria-valuenow"),
          "1",
        );
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByText("2 / 7", { exact: true }).waitFor({ state: "attached" });
        await page.getByRole("button", { name: "Close local registration", exact: true }).click();
        await page
          .getByText("Registration is closed. Existing learners retain Class access and evidence.", {
            exact: true,
          })
          .waitFor();
        await page.reload();
        await page.getByRole("button", { name: "Open local registration", exact: true }).waitFor();
        await page.goto(origin + "/#/register/network-local");
        await page.getByRole("button", { name: "Open my class", exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Confirm registration", exact: true }).count(), 0);
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Local session attendance · Alex Morgan").selectOption("present");
        assert.equal(await page.getByLabel("Local assessment points · Alex Morgan").isDisabled(), true);
        await page.getByLabel("Local session attendance · Sam Okoye").selectOption("absent");
        await page.reload();
        assert.equal(await page.getByLabel("Local session attendance · Alex Morgan").inputValue(), "present");
        assert.equal(await page.getByLabel("Local session attendance · Sam Okoye").inputValue(), "absent");
        await switchWorkspace(/^Alex Morgan Learner$/);
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "dashboard");
        await page.goto(origin + "/#/learning");
        await page
          .getByRole("button", { name: "Open class AI & Digital Skills · Local Congregation Learning Hall" })
          .waitFor();
        await page.goto(origin + "/#/classes/network-local");
        await page.getByRole("tab", { name: "Roster" }).click();
        await page.getByText("Alex Morgan", { exact: true }).first().waitFor();
        await page.goto(origin + "/#/completion/demo-ministry");
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await page.goto(origin + "/#/learning/classes/demo-ministry");
        for (const lesson of [
          "Church history",
          "Biblical interpretation",
          "Theology",
          "Leadership",
          "Community development",
          "Capstone",
        ]) {
          await page.getByRole("button", { name: "Open " + lesson, exact: true }).click();
          await page.getByRole("heading", { name: lesson, exact: true, level: 2 }).waitFor();
          await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        }
        await page.goto(origin + "/#/completion/demo-ministry");
        await page.getByRole("button", { name: "Confirm noncredit completion" }).click();
        await page.getByRole("button", { name: "Issue completion achievement" }).click();
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page.getByText("Noncredit ministry certificate", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("Noncredit ministry certificate", { exact: true }).waitFor();
        await page.goto(origin + "/#/completion/network-local");
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await page.getByLabel("Learner", { exact: true }).selectOption({ label: "Sam Okoye" });
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await page.getByLabel("Learner", { exact: true }).selectOption({ label: "Alex Morgan" });
        await page.goto(origin + "/#/learning/classes/network-local");
        await page.getByRole("button", { name: "Open Practice activity", exact: true }).click();
        await page.getByRole("heading", { name: "Practice activity", exact: true, level: 2 }).waitFor();
        await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
        await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Local assessment points · Alex Morgan").selectOption("4");
        assert.equal(await page.getByLabel("Local assessment points · Sam Okoye").isDisabled(), true);
        await page.reload();
        assert.equal(await page.getByLabel("Local assessment points · Alex Morgan").inputValue(), "4");
        assert.equal(await page.getByLabel("Local assessment points · Sam Okoye").inputValue(), "");
        await verifySurface("distributed-class-roster");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("distributed-class-roster-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        // A newly activated instructor at the delivery site takes over; delivery and evidence stay in place.
        await switchWorkspace(/Platform administrator/);
        await page.waitForURL("**/#/platform/accounts");
        await page.goto(origin + "/#/organizations/local-congregation/people");
        await page.getByRole("button", { name: "Invite staff", exact: true }).click();
        const inviteFacilitator = page.getByRole("dialog", { name: "Invite staff" });
        await inviteFacilitator.getByRole("textbox", { name: "Full name" }).fill("Kai Fernandez");
        await inviteFacilitator.getByRole("textbox", { name: "Email address" }).fill("kai@example.org");
        await inviteFacilitator.getByRole("combobox", { name: "Role" }).selectOption("Room facilitator");
        await inviteFacilitator.getByRole("button", { name: "Send invitation", exact: true }).click();
        for (const action of ["Record invitation acceptance", "Activate site access"]) {
          await page.getByRole("button", { name: "Actions for Kai Fernandez", exact: true }).click();
          await page.getByRole("menuitem", { name: action, exact: true }).click();
        }
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Facilitator").selectOption({ label: "Kai Fernandez" });
        await page.getByRole("button", { name: "Assign facilitator", exact: true }).click();
        await page.reload();
        assert.equal(await page.getByLabel("Facilitator").locator("option:checked").textContent(), "Kai Fernandez");
        assert.equal(await page.getByLabel("Local assessment points · Alex Morgan").inputValue(), "4");
        await page.goto(origin + "/#/classes/network-local");
        await page.getByText("Kai Fernandez", { exact: true }).first().waitFor();
        // Completion is reviewed per learner: Sam Okoye has no completed activities, so it is held.
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await page.getByRole("button", { name: "Actions for Sam Okoye", exact: true }).click();
        await page.getByRole("menuitem", { name: "Review completion for Sam Okoye", exact: true }).click();
        await page.waitForURL("**/#/completion/network-local?learner=learner-*");
        await page.getByText("Sam Okoye", { exact: true }).first().waitFor();
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await switchWorkspace(/^Alex Morgan Learner$/);
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "dashboard");
        await page.goto(origin + "/#/completion/network-local");
        await page.getByRole("button", { name: "Confirm noncredit completion" }).click();
        await page.getByRole("button", { name: "Issue completion achievement" }).click();
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL("**/#/learning/credentials?workspace=dashboard");
        await page.getByText("Local digital-skills achievement", { exact: true }).waitFor();
        const localAward = page
          .locator("[data-credential-card]")
          .filter({ hasText: "Local digital-skills achievement" });
        await clickCredentialArtwork(localAward);
        await page.getByText("Alex Morgan", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Back to My Learning", exact: true }).click();
        // Sam's administrator-scoped wallet stays empty after Alex's award and survives persistence.
        await page.goto(origin + "/#/completion/network-local");
        await page.getByLabel("Learner", { exact: true }).selectOption({ label: "Sam Okoye" });
        await assertHeld(page.getByRole("button", { name: "Confirm noncredit completion" }));
        await page.getByRole("button", { name: "Learner credentials", exact: true }).click();
        await page.waitForURL(/#\/learning\/credentials\?workspace=siteHome&learner=learner-\d+/);
        await page.getByRole("main").waitFor();
        assert.equal(await page.getByText("Local digital-skills achievement", { exact: true }).count(), 0);
        await page.reload();
        assert.equal(await page.getByText("Local digital-skills achievement", { exact: true }).count(), 0);
        await page.goto(origin + "/#/classes/network-local");
        await page.getByRole("tab", { name: "Roster", exact: true }).click();
        await page.getByRole("row", { name: /Alex Morgan.*Completion confirmed/ }).waitFor();
        assert.equal(await page.getByRole("row", { name: /Sam Okoye.*Completion confirmed/ }).count(), 0);
        await page.goto(origin + "/#/intelligence");
        await expectMetric(
          page.getByRole("region", { name: "Current participation" }),
          "National initiative completions",
          3,
        );
        await page.goto(origin + "/#/learning/classes/demo-secondary");
        for (const lesson of ["Orientation", "Academic planning"]) {
          await page.getByRole("button", { name: "Open " + lesson, exact: true }).click();
          await page.getByRole("heading", { name: lesson, exact: true, level: 2 }).waitFor();
          await page.getByRole("button", { name: "Mark activity complete", exact: true }).click();
          await page.getByRole("button", { name: "Activity completed", exact: true }).waitFor();
        }
        await page.goto(origin + "/#/assessment-scoring/demo-secondary");
        await page.getByRole("spinbutton", { name: "Orientation reflection" }).fill("80");
        await page.getByRole("spinbutton", { name: "Academic planning portfolio" }).fill("90");
        await page.getByRole("button", { name: "Save academic scores" }).click();
        await page.getByRole("button", { name: "Open registrar review" }).click();
        await assertHeld(page.getByRole("button", { name: "Issue academic transcript" }));
        await page.getByRole("button", { name: "Release academic grades" }).click();
        await assertHeld(page.getByRole("button", { name: "Issue academic transcript" }));
        await page.getByRole("button", { name: "Adopt official academic grade" }).click();
        await page.getByRole("button", { name: "Award academic credit" }).click();
        await page.getByRole("button", { name: "Release report card" }).click();
        await page.getByRole("button", { name: "Issue academic transcript" }).click();
        await page.goto(origin + "/#/family/report-cards");
        await page.getByText("Secondary Academy report card", { exact: true }).waitFor();
        await page.goto(origin + "/#/family/transcripts");
        await page.getByRole("link", { name: "Secondary Academy transcript", exact: true }).click();
        await page.getByRole("heading", { name: "Secondary Academy transcript", exact: true }).waitFor();
        await page.reload();
        await page.getByText("85% · 0.5 example credits earned", { exact: true }).waitFor();

        // Academic correction requires a rationale, supports cancellation without damaging issued records,
        // and creates new guardian-visible report-card and transcript revisions instead of rewriting history.
        await page.goto(origin + "/#/assessment-scoring/demo-secondary");
        await page.getByRole("button", { name: "Start grade correction", exact: true }).click();
        await page.getByText("Explain why the released grade needs correction.", { exact: true }).waitFor();
        await page.getByLabel("Grade correction reason").fill("Review moderated scoring evidence");
        await page.getByRole("button", { name: "Start grade correction", exact: true }).click();
        await page.getByRole("button", { name: "Cancel grade correction", exact: true }).waitFor();
        await page.getByRole("spinbutton", { name: "Orientation reflection" }).fill("70");
        await page.getByRole("button", { name: "Save academic scores" }).click();
        await page.getByRole("button", { name: "Cancel grade correction", exact: true }).click();
        await page.getByRole("button", { name: "Start grade correction", exact: true }).waitFor();
        await page.getByText("80", { exact: true }).waitFor();
        assert.equal(await page.getByText("70", { exact: true }).count(), 0);
        await page.reload();
        await page.getByText("80", { exact: true }).waitFor();
        assert.equal(await page.getByText("70", { exact: true }).count(), 0);
        await page.getByLabel("Grade correction reason").fill("Moderated review corrected both assessment scores");
        await page.getByRole("button", { name: "Start grade correction", exact: true }).click();
        await page.getByRole("spinbutton", { name: "Orientation reflection" }).fill("90");
        await page.getByRole("spinbutton", { name: "Academic planning portfolio" }).fill("100");
        await page.getByRole("button", { name: "Save academic scores" }).click();
        await verifySurface("academic-grade-correction");
        await page.getByRole("button", { name: "Open registrar review" }).click();
        await page.getByText("Moderated review corrected both assessment scores", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Release academic grades" }).click();
        await page.getByRole("button", { name: "Adopt official academic grade" }).click();
        await page.getByRole("button", { name: "Award academic credit" }).click();
        await page.getByRole("button", { name: "Correct report card", exact: true }).click();
        await page.getByRole("button", { name: "Issue corrected transcript", exact: true }).click();
        await page.goto(origin + "/#/family/report-cards");
        const reportCards = page.getByRole("link", { name: "Secondary Academy report card", exact: true });
        assert.equal(await reportCards.count(), 2);
        await reportCards.first().click();
        await page.getByText("Superseded", { exact: true }).waitFor();
        await page.getByText("85% · 0.5 example credits earned", { exact: true }).waitFor();
        await page.goto(origin + "/#/family/report-cards");
        await reportCards.last().click();
        await page.getByText("Released", { exact: true }).waitFor();
        await page.getByText("95% · 0.5 example credits earned", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("95% · 0.5 example credits earned", { exact: true }).waitFor();
        await verifySurface("academic-report-card-corrected");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("academic-report-card-corrected-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/family/transcripts");
        const transcripts = page.getByRole("link", { name: "Secondary Academy transcript", exact: true });
        assert.equal(await transcripts.count(), 2);
        await transcripts.last().click();
        await page.getByText("95% · 0.5 example credits earned", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("95% · 0.5 example credits earned", { exact: true }).waitFor();
        await page.goto(origin + "/#/organizations/secondary-academy");
        await page.getByRole("link", { name: "Organization reporting", exact: true }).click();
        await page.getByText("Grades 6–12 Academy · Current reference snapshot", { exact: true }).waitFor();
        await page.reload();
        await page.getByRole("link", { name: "Organization profile", exact: true }).waitFor();
        await page.goto(origin + "/#/workspace/reporting/national-denomination");
        const assertDistributedEvidence = async (operational = 1) => {
          const table = page.getByRole("table", { name: "Distributed Class evidence", exact: true });
          await table.waitFor();
          for (const [label, value] of [
            ["Operational classes", String(operational)],
            ["Class registrations", "2"],
            ["Attended session records", "1"],
            ["Assessed learners", "1"],
            ["Assessment points (total)", "4"],
            ["Reviewed completions", "1"],
          ]) {
            const row = table
              .getByRole("row")
              .filter({ has: page.getByRole("rowheader", { name: label, exact: true }) });
            await row.getByRole("cell", { name: value, exact: true }).waitFor();
          }
        };
        await assertDistributedEvidence();
        await verifySurface("distributed-class-national-evidence");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("distributed-class-national-evidence-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("link", { name: "Regional Jurisdiction", exact: true }).click();
        await assertDistributedEvidence();
        await page.getByRole("link", { name: "Local Congregation", exact: true }).click();
        await page.getByText("Local Congregation · Current reference snapshot", { exact: true }).waitFor();
        await assertDistributedEvidence();

        // Deactivating the assigned facilitator closes registration and blocks new work without erasing history.
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByRole("button", { name: "Open local registration", exact: true }).click();
        await page.getByRole("button", { name: "Close local registration", exact: true }).waitFor();
        await switchWorkspace(/Platform administrator/);
        await page.waitForURL("**/#/platform/accounts");
        await page.goto(origin + "/#/organizations/local-congregation/people");
        await page.getByRole("button", { name: "Actions for Kai Fernandez", exact: true }).click();
        await page.getByRole("menuitem", { name: "Deactivate site access", exact: true }).click();
        await page.getByRole("row", { name: /Kai Fernandez.*Access inactive/ }).waitFor();
        await switchWorkspace(/Site leader/);
        await page.waitForURL("**/#/site-overview");
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByText("Kai Fernandez · Access inactive", { exact: true }).first().waitFor();
        await assertHeld(page.getByRole("button", { name: "Open local registration", exact: true }));
        assert.equal(await page.getByRole("button", { name: "Register a learner", exact: true }).count(), 0);
        const deactivatedAlexAttendance = page.getByLabel("Local session attendance · Alex Morgan");
        const deactivatedAlexScore = page.getByLabel("Local assessment points · Alex Morgan");
        assert.equal(await deactivatedAlexAttendance.isDisabled(), true);
        assert.equal(await deactivatedAlexAttendance.inputValue(), "present");
        assert.equal(await deactivatedAlexScore.isDisabled(), true);
        assert.equal(await deactivatedAlexScore.inputValue(), "4");
        await page.reload();
        await page.getByText("Kai Fernandez · Access inactive", { exact: true }).first().waitFor();
        assert.equal(await deactivatedAlexAttendance.inputValue(), "present");
        assert.equal(await deactivatedAlexScore.inputValue(), "4");
        await verifySurface("distributed-class-facilitator-inactive-desktop");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("distributed-class-facilitator-inactive-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/workspace/reporting/local-congregation");
        await assertDistributedEvidence(0);

        // A new public learner cannot bypass the closure, while an active reassignment restores operation.
        await switchWorkspace(/Evelyn Brooks/);
        await page.goto(origin + "/#/community/classes/network-local");
        await page
          .getByRole("heading", {
            name: "AI & Digital Skills · Local Congregation Learning Hall",
            exact: true,
            level: 1,
          })
          .waitFor();
        assert.equal(
          await page
            .getByRole("button", { name: /Confirm free registration|Continue to registration|Join waitlist/ })
            .count(),
          0,
        );
        await switchWorkspace(/Site leader/);
        await page.goto(origin + "/#/deployments/network-local");
        await page.getByLabel("Facilitator", { exact: true }).selectOption("jordan");
        await page.getByRole("button", { name: "Assign facilitator", exact: true }).click();
        await page.getByText("Jordan Williams", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Open local registration", exact: true }).click();
        await page.getByRole("button", { name: "Close local registration", exact: true }).waitFor();
        assert.equal(await deactivatedAlexAttendance.isDisabled(), false);
        await page.getByLabel("Local session attendance · Sam Okoye").selectOption("late");
        await page.reload();
        assert.equal(await page.getByLabel("Local session attendance · Sam Okoye").inputValue(), "late");
        assert.equal(await deactivatedAlexScore.inputValue(), "4");
        await verifySurface("distributed-class-facilitator-restored-desktop");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("distributed-class-facilitator-restored-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });

        // Conference actions are shared across guardian and teacher workspaces.
        await page.goto(origin + "/#/family");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "family");
        await page.goto(origin + "/#/conferences");
        await page.getByRole("button", { name: "Dec 11 · 2:00 PM Pacific" }).click();
        await page.getByRole("button", { name: "Reschedule booking" }).click();
        await page.goto(origin + "/#/teaching");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "teaching");
        await page.goto(origin + "/#/conferences");
        await page
          .getByRole("row", { name: /Learning progress conference.*Dec 11 · 2:00 PM Pacific/ })
          .getByRole("button", { name: "Learning progress conference", exact: true })
          .click();
        await page.getByRole("textbox", { name: "Conference note" }).fill("Private preparation");
        await page.getByRole("button", { name: "Save preparation" }).click();
        await page.goto(origin + "/#/family");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "family");
        await page.goto(origin + "/#/conferences");
        await page
          .getByRole("row", { name: /Learning progress conference.*Dec 11 · 2:00 PM Pacific/ })
          .getByRole("button", { name: "Learning progress conference", exact: true })
          .click();
        assert.equal(await page.getByText("Private preparation", { exact: true }).count(), 0);
        await page.goto(origin + "/#/teaching");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "teaching");
        await page.goto(origin + "/#/conferences");
        await page
          .getByRole("row", { name: /Learning progress conference.*Dec 11 · 2:00 PM Pacific/ })
          .getByRole("button", { name: "Learning progress conference", exact: true })
          .click();
        await page.getByRole("textbox", { name: "Conference note" }).fill("Reviewed progress together");
        await page.getByLabel("Note visibility").selectOption("authorized_participants");
        await page.getByRole("button", { name: "Record held conference" }).click();
        await page.goto(origin + "/#/family");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "family");
        await page.goto(origin + "/#/conferences");
        await page.reload();
        await page
          .getByRole("row", { name: /Learning progress conference.*Dec 11 · 2:00 PM Pacific/ })
          .getByRole("button", { name: "Learning progress conference", exact: true })
          .click();
        await page.getByText("Reviewed progress together", { exact: true }).waitFor();

        // Author, publish, submit, finalize and release the same assignment across workspaces.
        await page.goto(origin + "/#/teaching/assignments");
        await page.getByRole("button", { name: "Create assignment", exact: true }).click();
        await page.getByLabel("Assignment title").fill("Evidence practice journey");
        await page.getByLabel("Instructions").fill("Compare two independent sources.");
        await page.getByLabel("Maximum points").fill("10");
        await page.reload();
        await page.getByRole("button", { name: "Create assignment", exact: true }).click();
        assert.equal(await page.getByLabel("Assignment title").inputValue(), "Evidence practice journey");
        assert.equal(await page.getByLabel("Instructions").inputValue(), "Compare two independent sources.");
        assert.equal(await page.getByLabel("Maximum points").inputValue(), "10");
        await page.getByRole("button", { name: "Save assignment draft" }).click();
        await page.waitForURL("**/#/teaching/assignments/a4");
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/assignments/a4");
        await page.getByText("This assignment is unavailable in your workspace.").waitFor();
        // Back-to-back hash changes must each apply their route persona in order, even when both
        // land before the app renders: the teacher must not keep draft access on the learner route.
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByRole("button", { name: "Publish assignment" }).waitFor();
        await page.evaluate(() => {
          location.hash = "#/";
          location.hash = "#/learning/assignments/a4";
        });
        await page.getByText("This assignment is unavailable in your workspace.").waitFor({ timeout: 5000 });
        assert.equal(await page.evaluate(() => sessionStorage.getItem("brentwood-reference:persona")), "dashboard");
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByRole("button", { name: "Publish assignment" }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/assignments/a4");
        await page.getByRole("textbox", { name: "Your response" }).fill("I verified both sources.");
        await page.reload();
        assert.equal(
          await page.getByRole("textbox", { name: "Your response" }).innerText(),
          "I verified both sources.",
        );
        await page.getByRole("button", { name: "Submit assignment" }).click();
        const submission = page.getByRole("dialog", { name: "Review submission" });
        await submission.getByRole("button", { name: "Cancel" }).click();
        assert.equal(
          await page.getByRole("textbox", { name: "Your response" }).innerText(),
          "I verified both sources.",
        );
        await page.getByRole("button", { name: "Submit assignment" }).click();
        await submission.getByRole("button", { name: "Submit", exact: true }).click();
        await page.getByRole("heading", { name: "Submitted response" }).waitFor();
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByLabel("Points awarded").fill("8");
        await page.getByLabel("Feedback", { exact: true }).fill("Good independent comparison.");
        await page.reload();
        assert.equal(await page.getByLabel("Points awarded").inputValue(), "8");
        assert.equal(await page.getByLabel("Feedback", { exact: true }).inputValue(), "Good independent comparison.");
        await page.getByRole("button", { name: "Finalize grade" }).click();
        await page.goto(origin + "/#/family");
        await page.goto(origin + "/#/learning/assignments/a4");
        assert.equal(await page.getByText("Good independent comparison.", { exact: true }).count(), 0);
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByRole("button", { name: "Release grade" }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/grades");
        await page.getByRole("row", { name: /Evidence practice journey.*8 \/ 10/ }).waitFor();
        await page.reload();
        await page.getByRole("row", { name: /Evidence practice journey.*8 \/ 10/ }).waitFor();

        // A requested second attempt must preserve the released first result until another release.
        await page.goto(origin + "/#/teaching/assignments/a4");
        await verifySurface("assignment-teacher-evaluation");
        await page.getByLabel("Revision request instructions").fill("Add a specific supporting source.");
        await page.getByRole("button", { name: "Request revision", exact: true }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/assignments/a4");
        await verifySurface("assignment-revision-requested");
        await page
          .getByRole("textbox", { name: "Your revision" })
          .fill("I verified the claim with an independent source.");
        await page.getByRole("button", { name: "Submit revised assignment", exact: true }).click();
        await submission.getByRole("button", { name: "Submit", exact: true }).click();
        await page.getByText("I verified both sources.", { exact: true }).waitFor();
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByLabel("Points awarded").fill("9");
        await page.getByRole("button", { name: "Finalize grade", exact: true }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/grades");
        await page.getByRole("row", { name: /Evidence practice journey.*8 \/ 10/ }).waitFor();
        await page.goto(origin + "/#/teaching/assignments/a4");
        await page.getByRole("button", { name: "Release grade", exact: true }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/grades");
        await page.getByRole("row", { name: /Evidence practice journey.*9 \/ 10/ }).waitFor();

        // Assessment authoring, access, scoring and release all consume the same fictional record.
        await page.goto(origin + "/#/learning/assessments/pilot");
        await assertHeld(page.getByRole("button", { name: "Start assessment" }));
        await page.goto(origin + "/#/assessment-scoring/pilot");
        await page.getByRole("textbox", { name: /Question title\s*\(required\)/ }).waitFor();
        await page.getByRole("button", { name: "Participant preview" }).click();
        await page.getByRole("region", { name: "Digital information skills assessment preview" }).waitFor();
        await page.getByRole("button", { name: "Participant preview" }).click();
        for (const command of [
          "Author assessment item",
          "Publish item version",
          "Author assessment form",
          "Publish assessment form",
          "Create administration",
          "Open administration",
          "Appoint scorer",
          "Grant assessment access",
        ]) {
          await page.getByRole("button", { name: command, exact: true }).click();
        }
        await page.goto(origin + "/#/learning/assessments/pilot");
        await page.getByRole("button", { name: "Start assessment" }).click();
        const assessmentResponse = page.locator("#question-assessment-response");
        await assessmentResponse.fill("Compare independent evidence and verify the original source.");
        await page.reload();
        assert.equal(
          await assessmentResponse.inputValue(),
          "Compare independent evidence and verify the original source.",
        );
        await page.getByRole("button", { name: "Save response" }).click();
        await page.reload();
        await page.getByRole("button", { name: "Review submission" }).click();
        await page.getByRole("button", { name: "Submit assessment", exact: true }).click();
        await page.getByRole("dialog").getByRole("button", { name: "Submit assessment", exact: true }).click();
        await page.goto(origin + "/#/assessment-scoring/pilot");
        await page.getByLabel("Awarded points (maximum 5)").fill("4");
        await page.getByRole("button", { name: "Record score" }).click();
        await page.getByRole("button", { name: /Finalize attempt/ }).click();
        await page.getByRole("button", { name: "Accept result" }).click();
        await page.getByRole("button", { name: "Adopt into gradebook" }).click();
        await page.goto(origin + "/#/learning/assessments/pilot");
        await page.getByText("Your result has not been released.").waitFor();
        await page.goto(origin + "/#/assessment-scoring/pilot");
        await page.getByRole("button", { name: "Release assessment grade" }).click();
        await page.goto(origin + "/#/");
        await page.goto(origin + "/#/learning/grades");
        await page.getByRole("row", { name: /Digital information skills assessment.*4 \/ 5/ }).waitFor();
        await page.reload();
        await page.getByRole("row", { name: /Digital information skills assessment.*4 \/ 5/ }).waitFor();

        // Survey invitation participation uses the same review-before-submission engine.
        await page.goto(origin + "/#/surveys");
        for (const command of [
          "Create survey draft",
          "Add question",
          "Publish survey version",
          "Create campaign",
          "Open campaign",
          "Invite Alex Morgan",
        ]) {
          await page.getByRole("button", { name: command, exact: true }).click();
        }
        await page.goto(origin + "/#/surveys/pilot/respond");
        await page
          .getByRole("textbox", { name: /What helped you learn\?\s*\(required\)/ })
          .fill("Guided source comparison.");
        await page.getByRole("button", { name: "Review feedback" }).click();
        await page.getByRole("button", { name: "Submit feedback" }).click();
        await page.getByText("Feedback submitted. This invitation has been redeemed.").waitFor();
        await page.reload();
        await page.getByText("Feedback submitted. This invitation has been redeemed.").waitFor();

        // System broadcasts are separate from personal notification receipts.
        await page.goto(origin + "/#/platform/accounts");
        await page.getByRole("button", { name: "System announcements", exact: true }).click();
        const announcements = page.getByRole("dialog", { name: "Manage system announcements" });
        await announcements.getByRole("textbox", { name: /^Title/ }).fill("Learner service bulletin");
        await announcements.getByLabel("Message", { exact: true }).fill("Review the service update.");
        await announcements.getByLabel("Severity").selectOption("danger");
        await announcements.getByLabel("Audience").selectOption("dashboard");
        await announcements.getByLabel("Require acknowledgment").check();
        await announcements.getByRole("button", { name: "Publish announcement" }).click();
        await page.goto(origin + "/#/family");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "family");
        const broadcasts = page.getByRole("region", { name: "System announcements", exact: true });
        assert.equal(await broadcasts.getByText("Learner service bulletin").count(), 0);
        await page.goto(origin + "/#/");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "dashboard");
        await page.goto(origin + "/#/learning");
        await broadcasts.getByText("Learner service bulletin").waitFor();
        await broadcasts.getByRole("button", { name: "Acknowledge Learner service bulletin" }).click();
        await page.reload();
        await broadcasts.getByText("Acknowledged", { exact: true }).waitFor();
        await broadcasts.getByText("Learner service bulletin").waitFor();
        await page.goto(origin + "/#/platform/accounts");
        await page.getByRole("button", { name: "System announcements", exact: true }).click();
        await announcements.getByRole("button", { name: "Withdraw Learner service bulletin" }).click();
        await announcements.getByLabel("Filter announcements").selectOption("Withdrawn");
        await announcements.getByText("Learner service bulletin", { exact: true }).waitFor();
        await announcements.getByRole("button", { name: "Close", exact: true }).click();
        await page.goto(origin + "/#/");
        await page.waitForFunction(() => sessionStorage.getItem("brentwood-reference:persona") === "dashboard");
        await page.goto(origin + "/#/learning");
        assert.equal(await broadcasts.getByText("Learner service bulletin").count(), 0);
        // Family notices, daily records and excuse decisions are separate persistent operations.
        await page.goto(origin + "/#/family/attendance");
        await page.getByLabel("Absence notice reason").fill("Medical appointment");
        await page.getByRole("button", { name: "Report absence for Dec 7" }).click();
        await page.goto(origin + "/#/teaching/attendance");
        await page.getByRole("button", { name: "Acknowledge absence notice" }).click();
        await page.getByRole("button", { name: "Record daily attendance", exact: true }).click();
        await page.getByLabel("New attendance state").selectOption("absent");
        await page.getByLabel("Attendance evidence").fill("Staff observation");
        await page.getByRole("button", { name: "Save attendance record" }).click();
        await page.goto(origin + "/#/family/attendance");
        await page.getByRole("button", { name: "Request excuse · Dec 7, 2026" }).click();
        await page.getByLabel("Excuse reason").fill("Medical appointment");
        await page.getByRole("button", { name: "Submit excuse request" }).click();
        await page.goto(origin + "/#/teaching/attendance");
        await page.getByLabel("Excuse review reason").fill("Verified explanation");
        await page.getByRole("button", { name: "Approve excuse" }).click();
        await page.goto(origin + "/#/family/attendance");
        await page.reload();
        await page.getByRole("row", { name: /Dec 7, 2026.*Excused/ }).waitFor();

        // A correction before review strands no request: staff close the obsolete excuse without changing attendance.
        await page.goto(origin + "/#/teaching/attendance");
        await page.getByRole("button", { name: "Actions for Alex Morgan on Dec 4, 2026" }).click();
        await page.getByRole("menuitem", { name: "Correct attendance" }).click();
        await page.getByLabel("New attendance state").selectOption("absent");
        await page.getByLabel("Attendance evidence").fill("Family reported a medical appointment");
        await page.getByRole("button", { name: "Save correction" }).click();
        await page.goto(origin + "/#/family/attendance");
        await page.getByRole("button", { name: "Request excuse · Dec 4, 2026" }).click();
        await page.getByLabel("Excuse reason").fill("Medical appointment");
        await page.getByRole("button", { name: "Submit excuse request" }).click();
        await page.goto(origin + "/#/teaching/attendance");
        await page.getByRole("button", { name: "Actions for Alex Morgan on Dec 4, 2026" }).click();
        await page.getByRole("menuitem", { name: "Correct attendance" }).click();
        await page.getByLabel("New attendance state").selectOption("present");
        await page.getByLabel("Attendance evidence").fill("Teacher confirmed the learner arrived");
        await page.getByRole("button", { name: "Save correction" }).click();
        await page.getByText(/This request refers to a superseded attendance record/).waitFor();
        assert.equal(await page.getByRole("button", { name: "Approve excuse" }).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Deny excuse" }).count(), 0);
        await page.getByRole("button", { name: "Close obsolete excuse" }).click();
        await page.getByText("Explain why the obsolete request is being closed.", { exact: true }).waitFor();
        await page
          .getByLabel("Excuse closure reason")
          .fill("Current attendance already records the learner as present");
        await verifySurface("daily-attendance-obsolete-excuse");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("daily-attendance-obsolete-excuse-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.getByRole("button", { name: "Close obsolete excuse" }).click();
        await page.getByText("Closed after attendance correction", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Close obsolete excuse" }).count(), 0);
        await page.goto(origin + "/#/family/attendance");
        await page.reload();
        await page.getByRole("row", { name: /Dec 4, 2026.*Present/ }).waitFor();
        await page.getByText("Closed after attendance correction", { exact: true }).waitFor();
        await page.getByText(/The original request was closed without approval or denial/).waitFor();
        await verifySurface("family-attendance-obsolete-excuse");
        await page.setViewportSize({ width: 390, height: 844 });
        await verifySurface("family-attendance-obsolete-excuse-mobile");
        await page.setViewportSize({ width: 1440, height: 900 });

        // Guardian-requested transfer for a minor: validated request, cancellation, registrar completion,
        // retained history and re-registration through a new guardian consent.
        await page.goto(origin + "/#/family");
        const applications = page.getByRole("region", { name: "Enrollment applications" });
        await applications.getByText("Alex Morgan · Enrolled", { exact: true }).waitFor();
        await applications.getByRole("link", { name: /After-School Learning/ }).click();
        await page.waitForURL("**/#/family/registration/demo-after-school");
        await page.getByRole("button", { name: "Request enrollment change", exact: true }).click();
        const changeRequest = page.getByRole("dialog", { name: "Request enrollment change" });
        await changeRequest.getByRole("combobox", { name: "Change" }).selectOption("transfer");
        await changeRequest.getByRole("button", { name: "Submit request", exact: true }).click();
        for (const message of [
          "Explain the reason for this change.",
          "Enter the intended last day.",
          "Enter the receiving school or program.",
          "Authorize the records release to request a transfer.",
        ])
          await changeRequest.getByText(message, { exact: true }).waitFor();
        await changeRequest.getByRole("textbox", { name: /Reason/ }).fill("Family is moving across town");
        await changeRequest.getByLabel(/Intended last day/).fill("2027-01-15");
        await changeRequest
          .getByRole("textbox", { name: /Receiving school or program/ })
          .fill("Northside Youth Center");
        await changeRequest.getByRole("checkbox", { name: /I authorize release/ }).check();
        await changeRequest.getByRole("button", { name: "Submit request", exact: true }).click();
        await page.getByText(/Transfer request submitted\. Alex Morgan keeps access/).waitFor();
        await page.getByRole("button", { name: "Cancel request", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Cancel enrollment change request?" })
          .getByRole("button", { name: "Cancel request", exact: true })
          .click();
        await page.getByRole("button", { name: "Request enrollment change", exact: true }).click();
        await changeRequest.getByRole("combobox", { name: "Change" }).selectOption("transfer");
        await changeRequest.getByRole("textbox", { name: /Reason/ }).fill("Family is moving across town");
        await changeRequest.getByLabel(/Intended last day/).fill("2027-01-15");
        await changeRequest
          .getByRole("textbox", { name: /Receiving school or program/ })
          .fill("Northside Youth Center");
        await changeRequest.getByRole("checkbox", { name: /I authorize release/ }).check();
        await changeRequest.getByRole("button", { name: "Submit request", exact: true }).click();
        await page.reload();
        await page.getByText(/Transfer request submitted\. Alex Morgan keeps access/).waitFor();
        await page.getByRole("link", { name: "Return to family", exact: true }).click();
        await applications.getByText("Alex Morgan · Transfer requested", { exact: true }).waitFor();
        await page.goto(origin + "/#/enrollments");
        await page.getByRole("tab", { name: "Placements", exact: true }).click();
        const requestedRow = page.getByRole("row", { name: /After-School Learning.*Transfer requested/ });
        await requestedRow.getByRole("button", { name: "Alex Morgan", exact: true }).click();
        await page.getByText("Transfer to Northside Youth Center", { exact: true }).waitFor();
        await page.getByText("Authorized by guardian", { exact: true }).waitFor();
        await verifySurface("guardian-transfer-review");
        await page.getByRole("button", { name: "Complete official transfer", exact: true }).click();
        await page.getByRole("tab", { name: "History", exact: true }).click();
        await page.getByRole("row", { name: /After-School Learning.*Transferred/ }).waitFor();
        await page.goto(origin + "/#/family");
        await applications
          .getByText("Alex Morgan · Transferred · new registration required", { exact: true })
          .waitFor();
        await page.goto(origin + "/#/family/registration/demo-after-school");
        await page
          .getByText(
            /Alex Morgan's transfer to Northside Youth Center was completed by the registrar \(last day 2027-01-15\)/,
          )
          .waitFor();
        await page.getByRole("button", { name: "Review guardian consent" }).waitFor();

        // A registrar withdraws an institutional placement; the seat is released and history is kept.
        await page.goto(origin + "/#/enrollments");
        await page.getByRole("tab", { name: "Placements", exact: true }).click();
        await page
          .getByRole("row", { name: /Financial Wellness.*Enrolled/ })
          .getByRole("button", { name: "Alex Morgan", exact: true })
          .click();
        await page.getByRole("button", { name: "Withdraw placement", exact: true }).click();
        const withdrawPlacement = page.getByRole("dialog", { name: "Withdraw placement?" });
        await withdrawPlacement.getByText(/Alex Morgan leaves Financial Wellness/).waitFor();
        await withdrawPlacement.getByRole("button", { name: "Withdraw placement", exact: true }).click();
        await page.reload();
        await page.getByRole("tab", { name: "Placements", exact: true }).click();
        await page
          .getByRole("row", { name: /Technology for Older Adults/ })
          .first()
          .waitFor();
        assert.equal(await page.getByRole("row", { name: /Financial Wellness/ }).count(), 0);
        await page.getByRole("tab", { name: "History", exact: true }).click();
        await page.getByRole("row", { name: /Financial Wellness.*Withdrawn/ }).waitFor();

        // Curriculum marketplace: an independent educator publishes and lists a version; the site buys a
        // license, the seller allocates payment and the license is fulfilled into the site library.
        await switchWorkspace(/Marcus Johnson/);
        // The educator's course was published earlier in this journey for the class proposal.
        await page.goto(origin + "/#/teaching/curriculum/ai-business-curriculum");
        await page.getByText(/^Published version \d+$/).waitFor();
        await page.goto(origin + "/#/teaching/practice/licensing");
        await page.getByRole("spinbutton", { name: /Site license fee/ }).fill("120");
        await page
          .getByRole("textbox", { name: /Listing description/ })
          .fill("Practical AI workflows for small businesses.");
        await page.getByRole("button", { name: "Publish marketplace listing", exact: true }).click();
        await switchWorkspace(/Site leader/);
        await page.goto(origin + "/#/marketplace/curriculum");
        await page.getByRole("link", { name: "AI for Small Business", exact: true }).first().click();
        await page.getByRole("button", { name: "Acquire site license", exact: true }).click();
        await page.getByRole("button", { name: "Review purchase", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Confirm purchase" })
          .getByRole("button", { name: "Submit payment", exact: true })
          .click();
        await page.getByRole("button", { name: "Refresh payment status", exact: true }).click();
        await page.getByText(/Payment status checked: still awaiting seller allocation/).waitFor();
        await page.getByRole("button", { name: "Record simulated seller payment allocation", exact: true }).click();
        await page.getByRole("button", { name: "Refresh access status", exact: true }).click();
        await page.getByText("License active. Adoption is a separate action.", { exact: true }).waitFor();
        await page.reload();
        await page.getByText("License active. Adoption is a separate action.", { exact: true }).waitFor();
        await verifySurface("curriculum-license-fulfilled");
        await page.goto(origin + "/#/operations/curriculum/licenses");
        await page.getByText("AI for Small Business", { exact: false }).first().waitFor();

        // Professional services: a client requests a published service, the educator accepts, the client agrees
        // an appointment, the educator records delivery, and the client accepts deliverables and settles.
        const service = "Private AI coaching";
        const appointment = "January 12, 2027 · 1:00–3:00 PM Pacific";
        const engagementRow = "Alex Morgan, " + service;
        await page.goto(origin + "/#/marketplace/educators/services");
        await page.reload();
        await page
          .getByRole("row", { name: new RegExp(service) })
          .getByRole("button", { name: "Request service" })
          .click();
        await page.getByRole("button", { name: "Submit request", exact: true }).click();
        await page
          .getByRole("dialog", { name: "Submit provider request" })
          .getByRole("button", { name: "Submit request", exact: true })
          .click();
        await page.getByText("Engagement status: Awaiting provider acceptance", { exact: false }).waitFor();
        const engagementUrl = page.url();
        await page.goto(origin + "/#/teaching/practice/services");
        await page.reload();
        await page.getByRole("button", { name: "Actions for " + engagementRow, exact: true }).click();
        await page.getByRole("menuitem", { name: "Open engagement" }).click();
        await page.getByRole("button", { name: "Accept engagement", exact: true }).click();
        await page.goto(engagementUrl);
        await page.reload();
        await page.getByRole("combobox", { name: "Agreed session" }).selectOption(appointment);
        await page.getByRole("button", { name: "Agree schedule", exact: true }).click();
        await page
          .getByText("Delivery is recorded separately from scheduling for " + appointment + ".", { exact: true })
          .waitFor();
        await page.goto(origin + "/#/teaching/practice/services");
        await page.reload();
        await page
          .getByRole("row", { name: new RegExp("Alex Morgan.*" + service + ".*January 12, 2027.*Scheduled") })
          .waitFor();
        await page.getByRole("button", { name: "Actions for " + engagementRow, exact: true }).click();
        await page.getByRole("menuitem", { name: "Open engagement" }).click();
        await page.getByRole("button", { name: "Record delivery", exact: true }).click();
        await page.goto(engagementUrl);
        await page.reload();
        await page.getByRole("button", { name: "Accept deliverables", exact: true }).click();
        await page.getByRole("button", { name: "Record settlement", exact: true }).click();
        await page.getByText("Engagement status: Settled", { exact: true }).waitFor();
        await page.getByText("$150.00 simulated settlement", { exact: true }).waitFor();
        await page.goto(origin + "/#/calendar?date=2027-01-12");
        await page.getByText("Tuesday, January 12, 2027", { exact: true }).first().waitFor();
        await page.getByRole("button", { name: "Preview " + service, exact: true }).click();
        await page
          .getByRole("dialog")
          .getByText(/Professional services · Settled \(simulated\)/)
          .first()
          .waitFor();
        await page.goto(origin + "/#/teaching/earnings");
        await page.reload();
        const services = page.getByRole("region", { name: "Professional services", exact: true });
        await services.getByText("$150.00", { exact: true }).waitFor();
      },
    },
    {
      // Every route renders the frame width its functional pattern and geometry call for (page-patterns.ts).
      name: "page-patterns",
      signedIn: true,
      run: async () => {
        const samples = { ":classId": "digital", ":personId": "teacher" };
        const mismatches = [];
        const unavailable = [];
        for (const [key, route] of Object.entries(routes)) {
          const [pattern, geometry] = routePatterns[key];
          await page.goto(origin + "/#" + route.path.replace(/:\w+/g, (m) => samples[m]));
          await page.reload();
          const heading = page.locator("h1").first();
          await heading.waitFor();
          // A route whose fixture prerequisites are absent renders the shared unavailable state instead.
          if (/unavailable$/.test((await heading.textContent()) ?? "")) {
            unavailable.push(key);
            continue;
          }
          const width = await page.locator("[data-width]").first().getAttribute("data-width");
          const expected = pageWidthFor(pattern, geometry);
          if (width !== expected)
            mismatches.push(key + ": " + pattern + "/" + geometry + " renders " + width + ", expected " + expected);
        }
        assert.deepEqual(mismatches, []);
        // Shrink-only: these routes need demo setup first, which other journeys create.
        assert.deepEqual(unavailable.sort(), [
          "educatorDelivery",
          "educatorRegistration",
          // Created by blank-slate-institution, which checks their page patterns.
          "programClassTeaching",
          "staffTeaching",
          "virtualMeeting",
          "websitePreview",
        ]);
      },
    },
    {
      // Every entity page shows the approved header, not only a compliant component:
      // back link above one box, full-width cover, primary command first, tabs joined to the base.
      name: "entity-headers",
      signedIn: true,
      run: async () => {
        const pages = [
          ["siteHome", "/people/teacher", "person", "Jordan Williams"],
          ["siteHome", "/organizations/community", "organization", "Community Learning Network", { tabs: true }],
          [
            "intelligence",
            "/organizations/shcu",
            "organization",
            "South Hayward Community University",
            { cover: true, tabs: true },
          ],
          ["siteHome", "/organizations/community/sites/center", "site", "Community Learning Center", { tabs: true }],
          ["siteHome", "/programs/digital", "program", "AI & Digital Skills", { tabs: true }],
          ["siteHome", "/courses/digital", "course", "Practical Digital Skills", { tabs: true }],
          ["siteHome", "/classes/digital", "class", "AI & Digital Skills", { tabs: true }],
          ["siteHome", "/deployments/pilot", "deployment", "AI & Digital Skills deployment", { tabs: true }],
          ["teaching", "/teaching/classes/digital?mode=instructor", "class", "AI & Digital Skills", { tabs: true }],
          ["dashboard", "/learning/study-groups/digital", "study-group", "Digital skills study circle"],
          ["teaching", "/learning/study-groups/digital", "study-group", "Digital skills study circle", { tabs: true }],
          ["dashboard", "/calendar/session/m3", "event", undefined, { tabs: true, date: true }],
          ["adult", "/events/site-1", "event", "Community learning open house", { tabs: true, date: true }],
          [
            "adult",
            "/personal-learning/classes/demo-shcu-digital",
            "class",
            "Digital Skills & AI Foundations",
            { cover: true },
          ],
          [
            "adult",
            "/community/classes/demo-shcu-digital",
            "class",
            "Digital Skills & AI Foundations",
            { cover: true },
          ],
          [
            "adult",
            "/community/programs/shcu-digital-confidence",
            "program",
            "Digital Confidence",
            { cover: true, tabs: true },
          ],
          ["adult", "/community/faculty/shcu-maya-thompson", "person", "Maya Thompson"],
          [
            "adult",
            "/community/institutions/shcu",
            "organization",
            "South Hayward Community University",
            { cover: true, tabs: true },
          ],
          ["adult", "/community/sites/community-learning-center", "site", "Community Learning Center", { tabs: true }],
        ];
        for (const [persona, path, kind, title, expected = {}] of pages) {
          await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), persona);
          await page.goto(origin + "/#" + path);
          await page.reload();
          for (const width of [1280, 390]) {
            await page.setViewportSize({ width, height: 900 });
            const name = path + " at " + width;
            const header = page.locator("[data-record-presentation=profile]").first();
            await header.waitFor();
            if (title) await header.getByRole("heading", { level: 1, name: title, exact: true }).waitFor();
            const seen = await header.evaluate((element) => {
              const rect = (node) => node?.getBoundingClientRect();
              const heading = element.querySelector("h1");
              const back = element.querySelector(":scope > nav");
              const box = element.lastElementChild;
              const cover = element.querySelector("[data-record-cover] img");
              const controls = [...element.querySelectorAll("[data-header-actions] :is(a, button)")].filter((item) =>
                item.classList.contains("inline-flex"),
              );
              const solid = controls.map((item) => item.classList.contains("bg-primary"));
              return {
                kind: element.dataset.recordKind,
                cover: cover ? Math.abs(rect(cover).width - box.clientWidth) <= 1 : undefined,
                date: !!element.querySelector("[data-record-date]"),
                tabs: !!element.querySelector("[data-record-navigation] [role=tablist]"),
                backAbove: !back || rect(back).bottom <= rect(box).top,
                inside: rect(heading).left > rect(box).left && rect(heading).right <= rect(box).right,
                primaries: solid.filter(Boolean).length,
                primaryFirst: !solid.includes(true) || solid[0],
                overflow: document.documentElement.scrollWidth > window.innerWidth,
              };
            });
            assert.deepEqual(
              seen,
              {
                kind,
                cover: expected.cover ? true : undefined,
                date: !!expected.date,
                tabs: !!expected.tabs,
                backAbove: true,
                inside: true,
                primaries: Math.min(seen.primaries, 1),
                primaryFirst: true,
                overflow: false,
              },
              name,
            );
          }
        }
      },
    },
    {
      name: "community-education-public-demand",
      signedIn: false,
      run: async () => {
        await page.goto(origin + "/#/community/education/ai");
        await page.getByRole("heading", { name: "O02 · Artificial Intelligence (AI)", exact: true }).waitFor();
        await verifySurface("shcu-community-coming-soon-desktop", false);
        await page.getByRole("button", { name: "Get updates", exact: true }).click();
        await page
          .getByText("Updates requested. No seat is reserved and you are not registered.", { exact: true })
          .last()
          .waitFor();
        await page.getByRole("button", { name: "Get updates", exact: true }).click();
        await page.getByText("Update request already exists; no duplicate was created.", { exact: true }).waitFor();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P04");
        await page.getByRole("button", { name: "Get updates", exact: true }).click();
        await page.getByRole("button", { name: "Withdraw updates", exact: true }).click();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P05");
        await page.getByRole("button", { name: "Ask a question or request practical help", exact: true }).click();
        await page.getByLabel("What would help?", { exact: true }).selectOption("language");
        await page.getByLabel("Optional practical detail", { exact: true }).fill("Large-type printed handout");
        await page.getByRole("button", { name: "Send private request", exact: true }).click();
        await page.getByText("Your request · S01", { exact: true }).waitFor();
        await page.getByText("No arrangement confirmed yet", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Cancel my request", exact: true }).click();
        await page.getByText("Cancelled", { exact: true }).waitFor();
        await page.setViewportSize({ width: 320, height: 900 });
        await verifySurface("shcu-community-coming-soon-mobile", false);
        await page.setViewportSize({ width: 768, height: 900 });
        await verifySurface("shcu-community-coming-soon-tablet", false);
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.keyboard.press("Home");
        await page.keyboard.press("Tab");
        assert.ok(await page.evaluate(() => !!document.activeElement && document.activeElement !== document.body));
        const focus = await page.evaluate(() => {
          const style = getComputedStyle(document.activeElement);
          return { outline: style.outlineStyle, width: parseFloat(style.outlineWidth), shadow: style.boxShadow };
        });
        assert.ok(
          (focus.outline !== "none" && focus.width > 0) || focus.shadow !== "none",
          "Keyboard focus must be visible",
        );
        const controls = await page
          .locator("main button, main input, main select, main textarea")
          .evaluateAll((items) =>
            items
              .filter((item) => {
                const rect = item.getBoundingClientRect();
                const style = getComputedStyle(item);
                const labelled =
                  item.tagName === "BUTTON" ||
                  item.getAttribute("aria-label") ||
                  item.getAttribute("aria-labelledby") ||
                  (item.id && document.querySelector('label[for="' + item.id + '"]')) ||
                  item.closest("label");
                return (
                  style.display !== "none" &&
                  style.visibility !== "hidden" &&
                  (!labelled || rect.width < 24 || rect.height < 24)
                );
              })
              .map((item) => ({
                label: item.getAttribute("aria-label"),
                id: item.id,
                rect: item.getBoundingClientRect().toJSON(),
              })),
          );
        assert.deepEqual(controls, [], "Community controls need accessible names and at least 24×24 CSS-pixel targets");
        await page.evaluate(() => {
          document.documentElement.style.zoom = "200%";
        });
        await page.setViewportSize({ width: 1280, height: 900 });
        await verifySurface("shcu-community-coming-soon-zoom-200", false);
        await page.evaluate(() => {
          document.documentElement.style.zoom = "";
        });
        await page.setViewportSize({ width: 1440, height: 900 });
        await page.goto(origin + "/#/community/education/flourishing-intro");
        await page
          .getByRole("heading", { name: "O07 · From Fragmentation to Flourishing — Introduction", exact: true })
          .waitFor();
        await page
          .getByText("Nonclinical community education, not therapy, diagnosis or treatment.", { exact: true })
          .waitFor();
        assert.equal(await page.getByText(/proprietary workbook content/i).count(), 1);
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P02");
        await page.getByRole("button", { name: "Pass on private reflection", exact: true }).click();
        await page.getByRole("button", { name: "Passed · no reflection stored", exact: true }).waitFor();
        await page.reload();
        await page.getByRole("button", { name: "Pass on private reflection", exact: true }).waitFor();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P02");
        await page.getByRole("button", { name: "Passed · no reflection stored", exact: true }).waitFor();
        assert.equal(await page.getByLabel(/reflection narrative/i).count(), 0);
        await page.getByRole("button", { name: "Print synthetic handout", exact: true }).click();
        await page.emulateMedia({ media: "print" });
        await page.pdf({ path: "artifacts/reference-application/shcu-ttm-learner-print.pdf", printBackground: true });
        await page.emulateMedia({ media: "screen" });
        await page.goto(origin + "/#/community/education/not-a-real-offering");
        await page.getByText(/This offering does not exist or is no longer public/).waitFor();
        await page.goto(origin + "/#/community/education/%2e%2e");
        await page.getByRole("heading", { name: "Sign in to Becomuna", exact: true }).waitFor();
        assert.equal(await page.getByText(/Browse the connected demonstration ecosystem/).count(), 0);
      },
    },
    {
      name: "community-education-connected-operations",
      signedIn: true,
      run: async () => {
        async function as(persona, view) {
          await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), persona);
          await page.goto(origin + "/#/operations/community-education/" + view);
          await page.reload();
          await page.getByRole("main").waitFor();
        }
        // Seed the same public interest/support records used by the independent anonymous journey.
        await page.goto(origin + "/#/community/education/ai");
        await page.getByRole("button", { name: "Get updates", exact: true }).click();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P04");
        await page.getByRole("button", { name: "Get updates", exact: true }).click();
        await page.getByRole("button", { name: "Withdraw updates", exact: true }).click();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P05");
        await page.getByRole("button", { name: "Ask a question or request practical help", exact: true }).click();
        await page.getByRole("button", { name: "Send private request", exact: true }).click();
        await as("siteHome", "demand");
        await expectMetric(page, "Active update interests", 1);
        await page.getByRole("button", { name: "Publish schedule only", exact: true }).click();
        await page
          .getByText("Schedule published. Registration remains closed; nobody was enrolled.", { exact: true })
          .waitFor();
        await page.getByRole("button", { name: "Open registration & preview notices", exact: true }).click();
        await expectMetric(page, "Eligible simulated notices", 1);
        await page.getByRole("button", { name: "Add demand signal", exact: true }).click();
        await page.getByText("Accessible smartphone photography", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Start existing offering setup", exact: true }).click();
        await page.getByText("draft-community-offering-1", { exact: true }).waitFor();
        assert.equal(await page.getByText("Accessible smartphone photography", { exact: true }).count(), 1);
        await verifySurface("shcu-community-demand-desktop");
        await page.goto(origin + "/#/community/education/ai");
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P03");
        await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        await page.reload();
        await page.getByText(/Confirmed for 1 registration/).waitFor();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P04");
        await page.getByLabel("Session", { exact: true }).selectOption("ai-01");
        await page.getByRole("button", { name: "Join occurrence waitlist", exact: true }).click();
        await page.getByText("Waitlisted for ai-01 · no seat held", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Withdraw waitlist entry", exact: true }).click();
        assert.equal(await page.getByText("Waitlisted for ai-01 · no seat held", { exact: true }).count(), 0);
        for (const personId of ["P04", "P05", "P06"]) {
          await page.getByLabel("Fictional participant", { exact: true }).selectOption(personId);
          await page.getByLabel("Session", { exact: true }).selectOption("ai-02");
          await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
        }
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P02");
        await page.getByRole("button", { name: "Join occurrence waitlist", exact: true }).click();
        await page.getByText("Waitlisted for ai-02 · no seat held", { exact: true }).waitFor();
        await as("registrar", "participation");
        await page.getByRole("button", { name: "Confirm assisted registration", exact: true }).click();
        await page.getByRole("button", { name: "Check in selected participant", exact: true }).click();
        await page.getByRole("button", { name: "Check in selected participant", exact: true }).click();
        await page.getByText("Already checked in; duplicate attempt changed nothing.", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Request history claim review", exact: true }).click();
        await page.getByRole("button", { name: "Simulate verified binding", exact: true }).click();
        await page.getByText(/1 records visible after binding/).waitFor();
        await verifySurface("shcu-assisted-participation-desktop");
        await page.getByRole("button", { name: "Print confirmation & directions", exact: true }).click();
        await page.emulateMedia({ media: "print" });
        await page.pdf({
          path: "artifacts/reference-application/shcu-assisted-participation-print.pdf",
          printBackground: true,
        });
        await page.emulateMedia({ media: "screen" });
        await as("siteHome", "support");
        await page.getByRole("button", { name: "Confirm arrangement", exact: true }).click();
        await page
          .getByText(/Large-type handout confirmed/)
          .first()
          .waitFor();
        await page.getByRole("button", { name: "Cancel request", exact: true }).click();
        await page.getByText("Cancelled", { exact: true }).waitFor();
        await as("shcuExecutive", "support");
        await page.getByRole("button", { name: "Revoke G01 delegation", exact: true }).click();
        await page
          .getByText(/G01 delegation revoked/)
          .first()
          .waitFor();
        await as("teaching", "support");
        await page.getByText(/Ordinary faculty see no request details/).waitFor();
        assert.equal(await page.getByText("Large-type printed handout", { exact: true }).count(), 0);
        await as("registrar", "support");
        await page.getByText(/Only the participant, assigned support staff/).waitFor();
        assert.equal(await page.getByText("Large-type printed handout", { exact: true }).count(), 0);
        await as("adult", "schedule");
        await page.getByText("Your fictional identity", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Save policy draft", exact: true }).count(), 0);
        await as("adult", "outcomes");
        await page.getByText("Your fictional identity", { exact: true }).waitFor();
        assert.equal(await page.getByRole("button", { name: "Void selected paired response", exact: true }).count(), 0);
        assert.equal(await page.getByLabel("Fictional participant", { exact: true }).count(), 0);
        await as("dashboard", "participation");
        await page.getByText(/Access denied for this unrelated actor/).waitFor();
        assert.equal(await page.getByText("Evelyn Brooks · P01", { exact: true }).count(), 0);
        await as("siteHome", "schedule");
        await page.getByRole("button", { name: "Save policy draft", exact: true }).click();
        await page.getByRole("button", { name: "Record permitted makeup", exact: true }).click();
        await page.getByText(/Eligible for configured review/).waitFor();
        await page.getByRole("button", { name: "Move room & time", exact: true }).click();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P03");
        await page.getByLabel("Occurrence", { exact: true }).selectOption("ai-02");
        await page.getByRole("button", { name: "Cancel selected registration", exact: true }).click();
        await page.getByRole("button", { name: "Promote next eligible entry", exact: true }).click();
        await page.getByText("Active queue", { exact: true }).waitFor();
        await page.getByText("No active entries", { exact: true }).waitFor();
        await page.getByText("0 seats", { exact: true }).waitFor();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P07");
        await page.getByLabel("Occurrence", { exact: true }).selectOption("ai-lab-01");
        await page.getByRole("button", { name: "Confirm selected occurrence", exact: true }).click();
        await page.getByRole("button", { name: "Check in selected occurrence", exact: true }).click();
        await page
          .getByText("Not applicable · returning does not create a course enrollment", { exact: true })
          .waitFor();
        await verifySurface("shcu-flexible-recovery-desktop");
        await as("teaching", "delivery");
        await page.getByText(/Not ready: resolve both co-facilitator/).waitFor();
        await page.getByRole("button", { name: "Resolve assignment & preparation checklist", exact: true }).click();
        assert.equal(await page.getByRole("button", { name: "Approve corrected version", exact: true }).count(), 0);
        await as("siteHome", "delivery");
        assert.equal(
          await page.getByRole("button", { name: "Resolve assignment & preparation checklist", exact: true }).count(),
          0,
        );
        await page.getByRole("button", { name: "Approve corrected version", exact: true }).click();
        await page.getByText(/R01 current version: 2/).waitFor();
        await verifySurface("shcu-facilitator-delivery-desktop");
        await as("siteHome", "outcomes");
        await expectMetric(page, "Matched pairs", 2);
        await page.getByText(/mean \+1.5/).waitFor();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P01");
        await page.getByRole("button", { name: "Void selected paired response", exact: true }).click();
        await expectMetric(page, "Matched pairs", 1);
        await page.getByText(/P02 3→4 · n=1 · mean \+1.0/).waitFor();
        assert.equal(await page.getByText(/P01 2→4 and P02 3→4/).count(), 0);
        await verifySurface("shcu-community-outcomes-desktop");
        await as("shcuExecutive", "outcomes");
        await page.getByText(/Individual responses and sensitive-topic participation are unavailable/).waitFor();
        assert.equal(await page.getByRole("button", { name: "Save optional post response", exact: true }).count(), 0);
        await as("siteHome", "contribution");
        await page.getByRole("button", { name: "Express volunteer interest", exact: true }).click();
        await page.getByRole("button", { name: "Approve scoped assignment", exact: true }).click();
        await page.getByRole("button", { name: "Accept assignment", exact: true }).click();
        await page.getByRole("button", { name: "Review competence", exact: true }).click();
        await page.getByRole("button", { name: "Authorize scoped delivery", exact: true }).click();
        await page.getByRole("button", { name: "Create downstream workshop", exact: true }).click();
        await page.locator("dd").getByText("WORKSHOP-P07-V1", { exact: true }).waitFor();
        await page.getByText(/Direct verified 1 · downstream verified 0/).waitFor();
        for (const personId of ["P01", "P02", "P03", "P04", "P05", "P06"]) {
          await page.getByLabel("Downstream participant", { exact: true }).selectOption(personId);
          await page.getByRole("button", { name: "Record downstream participation", exact: true }).click();
        }
        await page.getByText(/Direct verified 1 · downstream verified 6/).waitFor();
        await page.getByRole("button", { name: "Submit service evidence", exact: true }).click();
        await page.getByRole("button", { name: "Return for correction", exact: true }).click();
        await page.getByLabel("Hours", { exact: true }).fill("1.5");
        await page.getByLabel("Reported residents", { exact: true }).fill("8");
        await page.getByRole("button", { name: "Submit corrected evidence", exact: true }).click();
        await page.getByRole("button", { name: "Verify supported measure", exact: true }).click();
        await page.getByText(/1.5 hours · 6 evidence-supported residents/).waitFor();
        await page.getByRole("button", { name: "Revoke trainer authorization", exact: true }).click();
        await page.getByRole("button", { name: "Revoke future access", exact: true }).click();
        await page.reload();
        await page.getByText("Revoked", { exact: true }).first().waitFor();
        await page.getByText(/Direct verified 1 · downstream verified 6/).waitFor();
        assert.equal(await page.getByRole("button", { name: "Create downstream workshop", exact: true }).count(), 0);
        await verifySurface("shcu-community-contribution-desktop");
        for (const [width, name] of [
          [768, "tablet"],
          [390, "mobile"],
        ]) {
          await page.setViewportSize({ width, height: 900 });
          await verifySurface("shcu-community-contribution-" + name);
        }
      },
    },
    {
      name: "community-education-fresh-records",
      signedIn: true,
      run: async () => {
        async function as(persona, view) {
          await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), persona);
          await page.goto(origin + "/#/operations/community-education/" + view);
          await page.reload();
          await page.getByRole("main").waitFor();
        }
        await as("registrar", "participation");
        await page.getByLabel("New fictional participant name", { exact: true }).fill("Fresh Learner One");
        await page.getByRole("button", { name: "Create minimal participant", exact: true }).click();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P-9");
        await page.getByRole("button", { name: "Create minimal participant", exact: true }).click();
        await page
          .getByText("A matching participant already exists. Review that identity instead of creating a duplicate.", {
            exact: true,
          })
          .waitFor();
        assert.equal(
          await page.evaluate(
            () =>
              JSON.parse(localStorage.getItem("brentwood-reference:pilot:v1")).communityEducation.people.filter(
                (person) => person.name === "Fresh Learner One",
              ).length,
          ),
          1,
        );
        await page.getByLabel("New fictional participant name", { exact: true }).fill("Fresh Learner Two");
        await page.getByLabel("Contact channel", { exact: true }).selectOption("phone");
        await page.getByLabel("Optional contact detail", { exact: true }).fill("Authorized fictional phone");
        await page.getByRole("button", { name: "Create minimal participant", exact: true }).click();
        for (const [personId, occurrenceId] of [
          ["P-9", "ai-lab-01"],
          ["P-10", "ai-lab-02"],
        ]) {
          await page.getByLabel("Fictional participant", { exact: true }).selectOption(personId);
          await page.getByLabel("Offering", { exact: true }).selectOption("ai-lab");
          await page.getByLabel("Occurrence", { exact: true }).selectOption(occurrenceId);
          await page.getByRole("button", { name: "Confirm assisted registration", exact: true }).click();
          await page.getByRole("button", { name: "Check in selected participant", exact: true }).click();
        }
        await page.reload();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P-9");
        await page.getByLabel("Offering", { exact: true }).selectOption("ai-lab");
        await page.getByLabel("Occurrence", { exact: true }).selectOption("ai-lab-01");
        await page.getByText("Attended", { exact: true }).waitFor();

        await as("siteHome", "outcomes");
        await page.getByLabel("Offering", { exact: true }).selectOption("ai-lab");
        for (const [personId, baseline, post] of [
          ["P-9", "2", "3"],
          ["P-10", "3", "4"],
        ]) {
          await page.getByLabel("Fictional participant", { exact: true }).selectOption(personId);
          await page.getByLabel("Optional confidence · 1 low to 5 high", { exact: true }).selectOption(baseline);
          await page.getByRole("button", { name: "Save optional baseline response", exact: true }).click();
          await page.getByLabel("Optional confidence · 1 low to 5 high", { exact: true }).selectOption(post);
          await page.getByRole("button", { name: "Save optional post response", exact: true }).click();
        }
        await expectMetric(page, "Matched pairs", 2);
        await page.getByText(/P-9 2→3 · P-10 3→4 · n=2 · mean \+1.0/).waitFor();
        await page.getByLabel("Offering", { exact: true }).selectOption("diabetes");
        await expectMetric(page, "Matched pairs", 2);

        await as("siteHome", "contribution");
        for (const [personId, hours, reach] of [
          ["P-9", "1", "2"],
          ["P-10", "2", "3"],
        ]) {
          await page.getByLabel("Participant and contributor", { exact: true }).selectOption(personId);
          await page.getByLabel("Service evidence record", { exact: true }).selectOption("");
          await page.getByLabel("Hours", { exact: true }).fill(hours);
          await page.getByLabel("Reported residents", { exact: true }).fill(reach);
          await page.getByRole("button", { name: "Submit service evidence", exact: true }).click();
          await page.getByText(hours + " hours · " + reach + " residents", { exact: true }).waitFor();
        }
        await page.getByLabel("Verified hours", { exact: true }).fill("1");
        await page.getByLabel("Verified reach", { exact: true }).fill("1");
        await page.getByRole("button", { name: "Verify supported measure", exact: true }).click();
        await page.getByText("1 hours · 1 evidence-supported residents", { exact: true }).waitFor();
        await page.getByLabel("Participant and contributor", { exact: true }).selectOption("P-9");
        await page.getByLabel("Service evidence record", { exact: true }).selectOption("SERVICE-P-9-1");
        await page.getByText("Submitted", { exact: true }).waitFor();
        await page.reload();
        await page.getByLabel("Participant and contributor", { exact: true }).selectOption("P-10");
        await page.getByLabel("Service evidence record", { exact: true }).selectOption("SERVICE-P-10-2");
        await page.getByText("1 hours · 1 evidence-supported residents", { exact: true }).waitFor();
        await verifySurface("shcu-fresh-records-desktop");
      },
    },
    {
      name: "community-education-exceptional-states",
      signedIn: true,
      run: async () => {
        async function as(persona, view) {
          await page.evaluate((value) => sessionStorage.setItem("brentwood-reference:persona", value), persona);
          await page.goto(origin + "/#/operations/community-education/" + view);
          await page.reload();
          await page.getByRole("main").waitFor();
        }
        async function fact(label) {
          return page.locator("dt").filter({ hasText: label }).locator("..").locator("dd").textContent();
        }

        // A-05: invalid and duplicate demand, an empty filter/reset, and direct-route denial.
        await as("siteHome", "demand");
        await page.getByLabel("Topic", { exact: true }).fill("");
        await page.getByRole("button", { name: "Add demand signal", exact: true }).click();
        await page.getByText("Describe the topic you want to learn.", { exact: true }).waitFor();
        await page.getByLabel("Topic", { exact: true }).fill("Accessible smartphone photography");
        await page.getByRole("button", { name: "Add demand signal", exact: true }).click();
        await page.getByText("Accessible smartphone photography", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Add demand signal", exact: true }).click();
        await page
          .getByText("This topic is already in private demand planning; no duplicate was created.", { exact: true })
          .waitFor();
        assert.equal(await page.getByText("Accessible smartphone photography", { exact: true }).count(), 1);
        await page.getByRole("button", { name: "Start existing offering setup", exact: true }).click();
        await page.getByLabel("Filter requests", { exact: true }).selectOption("unlinked");
        await page
          .getByText("No requests match this filter. Reset the filter or add a new topic.", { exact: true })
          .waitFor();
        await verifySurface("shcu-community-demand-empty-desktop");
        await page.getByLabel("Filter requests", { exact: true }).selectOption("all");
        await page.getByText("Accessible smartphone photography", { exact: true }).waitFor();
        await as("teaching", "demand");
        await page.getByText(/Demand details are restricted to the program coordinator/).waitFor();
        assert.equal(await page.getByText("Accessible smartphone photography", { exact: true }).count(), 0);
        await as("dashboard", "demand");
        await page.getByText(/Access denied for this unrelated actor/).waitFor();
        assert.equal(await page.getByText("Accessible smartphone photography", { exact: true }).count(), 0);

        // Open AI and leave exactly one seat in session 2 for the companion capacity check.
        await as("siteHome", "demand");
        await page.getByRole("button", { name: "Publish schedule only", exact: true }).click();
        await page.getByRole("button", { name: "Open registration & preview notices", exact: true }).click();
        await page.goto(origin + "/#/community/education/ai");
        for (const personId of ["P03", "P04", "P05"]) {
          await page.getByLabel("Fictional participant", { exact: true }).selectOption(personId);
          await page.getByRole("button", { name: "Confirm registration", exact: true }).click();
          await page.getByText(/Confirmed for 1 registration/).waitFor();
        }

        // B-03: a successful companion reservation consumes two seats; one remaining seat rejects two.
        await as("registrar", "participation");
        await page.getByLabel("Companion needs their own seat", { exact: true }).check();
        await page.getByRole("button", { name: "Confirm assisted registration", exact: true }).click();
        await page.getByText("Evelyn Brooks + separate companion seat", { exact: true }).waitFor();
        await page.goto(origin + "/#/community/education/diabetes");
        await page.getByText("10 of 12 seats available", { exact: true }).first().waitFor();
        await as("registrar", "participation");
        await page.getByLabel("Offering", { exact: true }).selectOption("ai");
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P07");
        await page.getByLabel("Companion needs their own seat", { exact: true }).check();
        await page.getByRole("button", { name: "Confirm assisted registration", exact: true }).click();
        await page
          .getByText("Two seats are needed but only 1 remains. No seats were booked.", { exact: true })
          .waitFor();
        await verifySurface("shcu-companion-capacity-desktop");
        await page.goto(origin + "/#/community/education/ai");
        const availableSession = await page
          .getByLabel("Session", { exact: true })
          .locator('option[value="ai-02"]')
          .textContent();
        assert.match(availableSession ?? "", /1 of 4 seats available/);

        // H-04: P01 needs no account, email, device, medical detail, or optional narrative.
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P01");
        await page.getByRole("button", { name: "Ask a question or request practical help", exact: true }).click();
        await page.getByLabel("What would help?", { exact: true }).selectOption("digital access");
        await page.getByRole("button", { name: "Send private request", exact: true }).click();
        await page.getByText("Your request · S01", { exact: true }).waitFor();
        await page.getByText("phone", { exact: true }).waitFor();
        assert.equal(await page.getByText(/p01@/i).count(), 0);
        await as("siteHome", "support");
        await page.getByText("S01 · digital access", { exact: true }).waitFor();
        await page.getByText("phone · non-digital response", { exact: true }).waitFor();
        await page.getByText("No optional explanation provided", { exact: true }).waitFor();

        // C-05: only affected registrations receive the change; attendance and other sessions stay intact.
        const attendanceBefore = await page.evaluate(
          () => JSON.parse(localStorage.getItem("brentwood-reference:pilot:v1")).communityEducation.attendance.length,
        );
        await as("siteHome", "schedule");
        await page.getByRole("button", { name: "Move room & time", exact: true }).click();
        for (const name of ["Jordan Lee", "Casey Rivera", "Sam Patel"]) {
          await page.getByText(new RegExp(name + " · Session moved to .*Accessible Room 4")).waitFor();
        }
        assert.equal(await page.getByText(/ · Session moved to .*Accessible Room 4 at 6:30–8:00 PM\./).count(), 3);
        assert.equal(await page.getByText(/Riley Thompson · Session moved/).count(), 0);
        const attendanceAfter = await page.evaluate(
          () => JSON.parse(localStorage.getItem("brentwood-reference:pilot:v1")).communityEducation.attendance.length,
        );
        assert.equal(attendanceAfter, attendanceBefore);
        await page.goto(origin + "/#/community/education/ai");
        await page.getByText(/January 19, 2027 · 6:30–8:00 PM/).waitFor();
        await page.getByText("Hayward Community Learning Center · Accessible Room 4", { exact: true }).waitFor();

        // C-06: both lab occurrences survive reload as two participations, never completion or an award.
        await as("siteHome", "schedule");
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P07");
        for (const occurrenceId of ["ai-lab-01", "ai-lab-02"]) {
          await page.getByLabel("Occurrence", { exact: true }).selectOption(occurrenceId);
          await page.getByRole("button", { name: "Confirm selected occurrence", exact: true }).click();
          await page.getByRole("button", { name: "Check in selected occurrence", exact: true }).click();
        }
        assert.equal(await fact("Lab participation count"), "2");
        await page.reload();
        await page.getByLabel("Fictional participant", { exact: true }).selectOption("P07");
        assert.equal(await fact("Lab participation count"), "2");
        assert.equal(
          await fact("Completion / award"),
          "Not applicable · returning does not create a course enrollment",
        );
        await verifySurface("shcu-drop-in-return-desktop");

        // E-03: an ordinary learner has no supervisor mutation, and the public aggregate has no identity.
        await as("siteHome", "contribution");
        await page.getByRole("button", { name: "Submit service evidence", exact: true }).click();
        await page.getByText(/2 hours · 10 residents/).waitFor();
        await as("adult", "contribution");
        await page
          .getByText("Only the assigned supervisor can return or verify this evidence.", { exact: true })
          .waitFor();
        assert.equal(await page.getByRole("button", { name: "Return for correction", exact: true }).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Verify supported measure", exact: true }).count(), 0);
        assert.equal(await fact("Public display"), "Small-cell and identity suppression applied");

        // F-03: the next-step link works without feedback, completion, a grade, or an award prerequisite.
        await as("siteHome", "outcomes");
        await page.getByRole("link", { name: "Explore a practical business workshop", exact: true }).click();
        await page.waitForURL("**/#/community/education/small-business");
        await page.getByRole("heading", { name: "O06 · Small Business Classes", exact: true }).waitFor();
        await page
          .getByText("Attendance stands on its own; feedback is optional and no completion or award is inferred.", {
            exact: true,
          })
          .waitFor();
        assert.equal(await fact("Completion"), "None");
        await page.getByRole("link", { name: "Explore AI learning", exact: true }).click();
        await page.waitForURL("**/#/community/education/ai");

        // I-01: R01 is learner-ready; direct denied R02/delivery links reveal no facilitator kit content.
        await page.goto(origin + "/#/community/education/flourishing-intro");
        await page.getByText("Approved learner resource", { exact: true }).waitFor();
        await page.getByRole("button", { name: "Print synthetic handout", exact: true }).waitFor();
        await as("adult", "delivery");
        await page.getByText(/Restricted delivery kit/).waitFor();
        assert.equal(
          await fact("R02 · Synthetic facilitator delivery guide"),
          "Restricted · assigned facilitator required",
        );
        assert.equal(await page.getByText(/75-minute proposed introduction/).count(), 0);
        assert.equal(await page.getByRole("button", { name: "Resolve assignment & preparation checklist" }).count(), 0);
        await verifySurface("shcu-denied-delivery-deep-link-desktop");
        await as("dashboard", "delivery");
        await page.getByText(/Access denied for this unrelated actor/).waitFor();
        assert.equal(await page.getByText("Content stewardship", { exact: true }).count(), 0);
        await page.evaluate(() => sessionStorage.removeItem("brentwood-reference:active-session"));
        await page.goto(origin + "/#/operations/community-education/delivery");
        await page.reload();
        await page.getByRole("heading", { name: "Sign in to Becomuna", exact: true }).waitFor();
        assert.equal(await page.getByText(/75-minute proposed introduction/).count(), 0);
      },
    },
  ];
  const unknown = (requestedJourneys ?? []).filter((name) => !journeys.some((journey) => journey.name === name));
  assert.deepEqual(unknown, [], "Unknown reference journeys");
  const failures = [];
  for (const journey of journeys.filter((journey) => !requestedJourneys || requestedJourneys.includes(journey.name))) {
    const started = Date.now();
    try {
      await openJourney(journey.signedIn);
      await journey.run();
      assert.deepEqual(external, [], "Reference app attempted external network access");
      assert.deepEqual(errors, [], "Reference app raised browser errors");
      console.log("PASS " + journey.name + " (" + Math.round((Date.now() - started) / 1000) + "s)");
    } catch (error) {
      failures.push(journey.name);
      console.error("FAIL " + journey.name + ": " + (error?.stack ?? error));
      // Evidence for intermittent failures: what the browser actually showed when an assertion failed.
      if (page && !page.isClosed()) {
        await page
          .screenshot({ path: "artifacts/reference-application/failure-" + journey.name + ".png", fullPage: true })
          .catch(() => {});
        const state = await page
          .evaluate(() => ({
            url: location.href,
            persona: sessionStorage.getItem("brentwood-reference:persona"),
            text: document.body.innerText.slice(0, 2000),
          }))
          .catch((reason) => ({ unavailable: String(reason) }));
        console.error("Reference failure state:", JSON.stringify(state, null, 2));
      }
    } finally {
      await context?.close();
    }
  }
  if (failures.length) throw new Error("Reference journeys failed: " + failures.join(", "));
  console.log("Reference journeys passed");
} finally {
  await browser?.close();
  server.kill();
}
