import assert from "node:assert/strict";

/** Runs after reference sign-in, before unrelated end-to-end mutations. */
export async function verifyIntelligence(page, origin, verifySurface) {
  const go = async (path) => {
    await page.goto(origin + "/#" + path);
    await page.getByRole("main").waitFor();
  };
  const report = page.getByRole("main");
  const heading = (name) => report.getByRole("heading", { name, exact: true });
  const table = (name) => report.getByRole("table", { name, exact: true });

  // Each role owns its own report, even though the reporting route is shared.
  for (const [path, scope, matrix] of [
    ["/", "Alex Morgan · own learning", "Learning activity by class"],
    ["/adult", "Danielle Mitchell · own learning", "Learning activity by class"],
    ["/older-adult", "Evelyn Brooks · own learning", "Learning activity by class"],
    ["/family", "Morgan family · authorized students", "Learning and attendance by student"],
    ["/teaching", "Assigned teaching portfolio", "Teaching portfolio by class"],
    ["/teaching/practice", "Independent educator · own offerings", "Teaching portfolio by class"],
    ["/facilitation", "Assigned physical room", "Current room presence"],
    ["/registrar", "pilot enrollment", "Class placement and capacity"],
    ["/site-overview", "local learning", "Class placement and capacity"],
    ["/platform/accounts", "Reference role-grant registry", "Role grants by state"],
  ]) {
    await go(path);
    if (
      [
        "/",
        "/adult",
        "/older-adult",
        "/family",
        "/teaching",
        "/teaching/practice",
        "/facilitation",
        "/registrar",
        "/site-overview",
      ].includes(path)
    ) {
      const grid = report.locator(".can-dashboard-grid[data-composition=primary]").first();
      await grid.waitFor();
      const primary = grid.locator("[data-dashboard-primary]");
      const rail = grid.locator("[data-dashboard-rail]");
      const learnerHome = ["/", "/adult", "/older-adult"].includes(path);
      if (!learnerHome || path === "/") await rail.waitFor();
      const original = page.viewportSize();
      await page.setViewportSize({ width: 1920, height: 1080 });
      const desktop = await grid.evaluate((element) => {
        const main = element.querySelector("[data-dashboard-primary]").getBoundingClientRect();
        const side = element.querySelector("[data-dashboard-rail]")?.getBoundingClientRect();
        if (!side) return null;
        return {
          main: main.width,
          side: side.width,
          aligned: Math.abs(main.top - side.top) < 2,
          separate: side.left >= main.right,
        };
      });
      if (desktop) {
        assert.ok(desktop.aligned && desktop.separate, path + " desktop columns");
        assert.ok(
          desktop.main / (desktop.main + desktop.side) >= 0.65 && desktop.main / (desktop.main + desktop.side) <= 0.76,
          path + " primary width",
        );
      }
      if (
        ["/family", "/teaching", "/teaching/practice", "/facilitation", "/registrar", "/site-overview"].includes(
          path,
        )
      ) {
        await rail.locator("[data-dashboard-tasks]").waitFor();
        assert.ok(
          await rail.evaluate((element) => element.firstElementChild.hasAttribute("data-dashboard-tasks")),
          path + " tasks first",
        );
      }
      if (path === "/teaching") await primary.locator("[data-teaching-session-hero]").waitFor();
      if (learnerHome) {
        const row = grid.locator("[data-dashboard-focus]");
        await row.locator("[data-learner-resume-hero]").waitFor();
        const focus = await row.evaluate((element) => {
          const [now, next, agenda] = [...element.children].map((child) => child.getBoundingClientRect());
          const total = now.width + next.width + agenda.width;
          return {
            ratios: [now.width / total, next.width / total, agenda.width / total],
            aligned: [next, agenda].every(
              (panel) => Math.abs(now.top - panel.top) < 2 && Math.abs(now.bottom - panel.bottom) < 2,
            ),
          };
        });
        assert.ok(focus.aligned, path + " focus row equal heights");
        assert.ok(
          focus.ratios.every((ratio, index) => Math.abs(ratio - [0.5, 0.25, 0.25][index]) < 0.03),
          path + " focus row 50/25/25",
        );
      }
      if (path === "/teaching") {
        await page.setViewportSize({ width: 390, height: 844 });
        const stacked = await grid.evaluate((element) => {
          const main = element.querySelector("[data-dashboard-primary]").getBoundingClientRect();
          const side = element.querySelector("[data-dashboard-rail]").getBoundingClientRect();
          return side.top >= main.bottom && Math.abs(main.left - side.left) < 2;
        });
        assert.ok(stacked, "Teaching dashboard stacks on narrow screens");
        assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
        await verifySurface("teaching-dashboard-narrow");
      }
      if (original) await page.setViewportSize(original);
    }
    if (["/", "/adult", "/older-adult", "/teaching"].includes(path)) {
      assert.equal(await report.getByRole("link", { name: "View reporting", exact: true }).count(), 0);
      if (path === "/teaching") {
        const hero = report.locator("[data-teaching-session-hero]");
        await hero.getByRole("heading", { name: "AI & Digital Skills", exact: true }).waitFor();
        await hero.getByText("Digital evidence", { exact: true }).waitFor();
        await hero.getByText("Enrolled learners", { exact: true }).waitFor();
        await hero.getByRole("button", { name: "Open class", exact: true }).waitFor();
        await verifySurface("teaching-session-hero");
        await report.getByRole("link", { name: "Explore instructional reporting", exact: true }).click();
      } else {
        await go("/workspace/reporting");
      }
    } else {
      await report.getByRole("link", { name: "View reporting", exact: true }).click();
    }
    await heading("Reporting & Intelligence").waitFor();
    await report.getByText(scope, { exact: false }).first().waitFor();
    await table(matrix).waitFor();
    if (path === "/teaching" || path === "/teaching/practice") {
      await heading("Instructional intelligence").waitFor();
      if (path === "/teaching") await table("Attendance by session").waitFor();
    }
    if (path === "/adult") {
      assert.equal(await table(matrix).getByText("Technology for Older Adults", { exact: true }).count(), 0);
    }
    if (path === "/registrar" || path === "/site-overview") {
      const priorities = report.getByRole("region", { name: "Operational priorities", exact: true });
      const application = priorities.getByRole("link", { name: /Review pilot application/ });
      await application.waitFor();
      assert.equal(
        await application.getAttribute("href"),
        path === "/registrar" ? "#/enrollments?review=applicant" : "#/enrollments?workspace=siteHome&review=applicant",
      );
    }
    if (path === "/family") {
      assert.equal(await table(matrix).getByRole("rowheader").count(), 2);
      await table(matrix).getByRole("rowheader").filter({ hasText: "Jordan Lee" }).waitFor();
    }
    await verifySurface("intelligence-role-" + (path === "/" ? "student" : path.slice(1).replaceAll("/", "-")));
  }

  // SHCU is deliberately not the national reporting workspace.
  await go("/executive/shcu");
  await heading("South Hayward Community University").waitFor();
  await table("SHCU class participation").waitFor();
  await verifySurface("intelligence-shcu-home");
  await report.getByRole("link", { name: "Explore intelligence", exact: true }).click();
  await heading("Reporting & Intelligence").waitFor();
  await heading("Learning participation funnel").waitFor();
  await table("SHCU class participation").waitFor();
  assert.equal(await report.getByText("National Leadership Initiative", { exact: true }).count(), 0);
  await verifySurface("intelligence-shcu-overview");
  await page.getByRole("button", { name: "Outcomes", exact: true }).click();
  await report.getByRole("button", { name: /Reviewed completions.*Unavailable/ }).waitFor();
  await verifySurface("intelligence-shcu-outcomes");
  await page.getByRole("button", { name: "Participant evidence", exact: true }).click();
  await report.getByRole("button", { name: /Participants providing feedback.*Unavailable/ }).waitFor();
  await verifySurface("intelligence-shcu-participant-evidence");
  await page.reload();
  await heading("Reporting & Intelligence").waitFor();
  await table("SHCU class participation").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await verifySurface("intelligence-shcu-mobile");
  await page.setViewportSize({ width: 1440, height: 900 });

  await go("/intelligence");
  await heading("National executive overview").waitFor();
  assert.equal(
    await report
      .locator("header")
      .filter({ has: heading("National executive overview") })
      .getByRole("button")
      .count(),
    0,
  );
  await heading("Participation and reviewed outcomes").waitFor();
  await heading("Current participation").waitFor();
  const nationalNav = report.getByRole("navigation", { name: "Intelligence reports" });
  await nationalNav.getByRole("button", { name: "Overview", exact: true }).waitFor();
  assert.equal(
    await nationalNav.getByRole("button", { name: "Overview", exact: true }).getAttribute("aria-current"),
    "page",
  );
  await page.getByRole("combobox", { name: "Reporting period" }).selectOption("3");
  await report.getByText("2026-09 to 2026-11", { exact: false }).first().waitFor();
  await page.getByRole("combobox", { name: "Reporting period" }).selectOption("6");
  await verifySurface("intelligence-national-overview");
  // National archive: view mode and expansion are local; filters survive.
  await go("/reports/participation");
  await heading("Participation trends").waitFor();
  const explorer = page.getByRole("complementary", { name: "Analytical explorer" });
  await explorer.waitFor();
  await explorer.getByRole("button", { name: "Filters", exact: true }).click();
  await page.getByRole("combobox", { name: "Reporting period" }).selectOption("3");
  await table("Monthly cohort performance").waitFor();
  assert.ok(
    await page
      .getByRole("combobox", { name: "Reporting period" })
      .evaluate((node) => node.getBoundingClientRect().width <= 320),
    "Report filter should not span the canvas",
  );
  assert.equal(await report.getByText("Chart unavailable. Exact values are below.", { exact: true }).count(), 0);
  await verifySurface("intelligence-history-trends");
  const menu = report.getByRole("button", { name: "Actions for Registrations by month", exact: true });
  await menu.click();
  await page.getByRole("menuitem", { name: "Show as table", exact: true }).click();
  const exact = table("Registrations by month exact values");
  await exact.waitFor();
  await exact.getByRole("button", { name: "Focus 2026-11", exact: true }).click();
  await report.getByText("Focused month: 2026-11 · period totals unchanged", { exact: true }).waitFor();
  await menu.click();
  await page.getByRole("menuitem", { name: "Expand visual", exact: true }).click();
  await report.getByRole("button", { name: "Return to report", exact: true }).click();
  await explorer.getByRole("button", { name: "Filters", exact: true }).click();
  assert.equal(await page.getByRole("combobox", { name: "Reporting period" }).inputValue(), "3");
  assert.equal(
    await exact.getByRole("button", { name: "Focus 2026-11", exact: true }).getAttribute("aria-pressed"),
    "true",
  );
  await page.getByRole("button", { name: "Program comparison", exact: true }).click();
  const decomposition = table("Program and month decomposition");
  await decomposition.getByRole("button", { name: "Expand Digital skills initiative", exact: true }).click();
  await decomposition.getByRole("button", { name: "Investigate 2026-11", exact: true }).click();
  await explorer.getByRole("heading", { name: "2026-11", exact: true }).waitFor();
  assert.equal(await page.getByRole("dialog", { name: "2026-11", exact: true }).count(), 0);
  await explorer.getByRole("button", { name: "Open source records", exact: true }).click();
  const drawer = page.getByRole("dialog", { name: "2026-11", exact: true });
  await drawer.getByRole("table", { name: "Archived registration evidence", exact: true }).waitFor();
  assert.equal(await drawer.getByText("National Leadership Initiative", { exact: true }).count(), 0);
  await verifySurface("intelligence-history-source-records");
  await drawer.getByRole("button", { name: "Close 2026-11", exact: true }).click();
  await verifySurface("intelligence-history-programs");
  await page.getByRole("button", { name: "Repeat participation", exact: true }).click();
  await table("Repeat registration by first observed cohort exact values").waitFor();
  await verifySurface("intelligence-history-cohorts");
  await page.setViewportSize({ width: 390, height: 844 });
  await report.getByRole("button", { name: "Filters & details", exact: true }).click();
  await verifySurface("intelligence-history-mobile");
  await report.getByRole("button", { name: "Filters & details", exact: true }).click();
  await explorer.getByRole("button", { name: "Filters", exact: true }).click();
  await verifySurface("intelligence-history-mobile-filters");
  await page.setViewportSize({ width: 1440, height: 900 });
  console.log("Intelligence acceptance: role scopes, SHCU, archive controls, evidence and responsive surfaces passed");
}
