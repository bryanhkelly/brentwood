import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, fireEvent } from "storybook/test";
import {
  EntityCard,
  PersonCard,
  CardCollection,
  RecordAttribution,
  RecordHeader,
  RecordLayout,
  RecordFacts,
} from "./record-layout";
import { DashboardPanel } from "./dashboard-layout";
import { DashboardProgress } from "./dashboard-widgets";
import { EnrolledClassCard as EnrolledClassCardComponent } from "./enrolled-class-card";
import { Avatar, StatusBadge } from "./workspace-panel";
import { Button } from "../ui/button";
import { ProductIcon } from "../ui/product-icon";
import { PageFrame, PageHeader } from "./page-frame";
import { BackNavigation } from "./page-navigation";
import {
  examplePortrait,
  exampleClassArtwork,
  exampleOrganizationMark,
  exampleSiteArtwork,
  exampleShcuCover,
} from "../../reference/fixtures/example-record-images";

const meta = {
  id: "v6-1-templates-directories-and-records",
  title: "06 Page archetypes/Directories and records",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const SchoolSiteDirectory: Story = {
  render: () => (
    <PageFrame width="wide">
      <RecordHeader
        title="Your school sites"
        subtitle="Choose a site to view current authorized operations and programs."
      />
      <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <EntityCard
          title="Valor Academy"
          subtitle="Oakland, California"
          meta="Pacific time"
          status={<StatusBadge>Site record</StatusBadge>}
          leading={
            <span aria-hidden="true" className="flex size-11 items-center justify-center border bg-muted font-semibold">
              V
            </span>
          }
          openLabel="Site Today"
          href="#valor"
          navigation="card"
          headingLevel="h2"
        >
          Church partner information, programs and operations belong to the selected site record.
        </EntityCard>
        <EntityCard
          title="Riverside Learning Center"
          subtitle="Sacramento, California"
          meta="Pacific time"
          status={<StatusBadge tone="attention">Review needed</StatusBadge>}
          href="#riverside"
          navigation="card"
          headingLevel="h2"
        >
          The status example is illustrative and would be supplied by an authorized service.
        </EntityCard>
        <EntityCard
          title="Northside Church School"
          subtitle="San Jose, California"
          meta="Pacific time"
          status={<StatusBadge>Draft</StatusBadge>}
          href="#northside"
          navigation="card"
          headingLevel="h2"
        >
          Configuration progress is distinct from operational approval.
        </EntityCard>
      </div>
    </PageFrame>
  ),
  play: async ({ canvas }) => {
    const card = canvas.getByRole("link", { name: /Valor Academy/ });
    await expect(card).toHaveStyle({ display: "flex", flexDirection: "column", borderRadius: "0px" });
    await card.focus();
    await expect(card).toHaveFocus();
  },
};

export const ApplicantRecord: Story = {
  render: () => (
    <PageFrame width="wide">
      <RecordLayout
        header={
          <RecordHeader
            metadata={[{ label: "Application", value: "APP-2026-1042" }]}
            title="Avery Kelly"
            focusOnMount
            subtitle="Valor Academy · Grade 9 · Application submitted October 29"
            leading={
              <span
                role="img"
                aria-label="Avery Kelly: no profile photo"
                className="flex size-16 items-center justify-center rounded-full border border-border bg-muted"
              >
                AK
              </span>
            }
            status={<StatusBadge tone="attention">Review required</StatusBadge>}
            actions={<Button variant="outline">Review evidence</Button>}
            breadcrumbs={
              <a href="#applications" className="underline">
                ← Applications
              </a>
            }
          />
        }
        navigation={
          <>
            <a
              href="#overview"
              aria-current="page"
              className="border-b-2 border-primary px-3 py-2 text-sm font-semibold text-primary"
            >
              Overview
            </a>
            <a href="#documents" className="px-3 py-2 text-sm text-muted-foreground">
              Documents
            </a>
            <a href="#history" className="px-3 py-2 text-sm text-muted-foreground">
              History
            </a>
          </>
        }
        main={
          <DashboardPanel title="Application information" id="overview">
            <p className="mb-4 text-sm text-muted-foreground">
              Keep the applicant and authorized next action visible on arrival; no unrelated create form above this
              record.
            </p>
            <RecordFacts
              label="Application facts"
              columns={3}
              items={[
                { label: "School", value: "Valor Academy" },
                { label: "Grade", value: "9" },
                { label: "Application state", value: "Review required" },
              ]}
            />
          </DashboardPanel>
        }
        railLabel="Application review context"
        rail={
          <DashboardPanel title="Next action">
            <p className="text-xs text-muted-foreground">Guardian evidence requires authorized registrar review.</p>
          </DashboardPanel>
        }
        activityLabel="Application history"
        activity={
          <>
            <h2 className="text-sm font-semibold">Activity</h2>
            <p className="mt-2 text-xs text-muted-foreground">Submission and review history from canonical events.</p>
          </>
        }
      />
    </PageFrame>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { name: "Avery Kelly" });
    const portrait = canvas.getByRole("img", { name: "Avery Kelly: no profile photo" });
    await expect(canvas.getByText("APP-2026-1042")).toBeVisible();
    await expect(canvas.queryByText("Admissions / APP-2026-1042")).not.toBeInTheDocument();
    const subtitle = canvas.getByText("Valor Academy · Grade 9 · Application submitted October 29");
    const edge = getComputedStyle(heading).direction === "rtl" ? "right" : "left";
    await expect(Math.abs(heading.getBoundingClientRect()[edge] - subtitle.getBoundingClientRect()[edge])).toBeLessThan(
      1,
    );
    await expect(heading).toHaveFocus();
    const style = heading.ownerDocument.defaultView!.getComputedStyle(heading);
    await expect(style.outlineStyle).toBe("none");
    const section = canvas.getByRole("heading", { name: "Application information" });
    await expect(parseFloat(style.fontSize)).toBeGreaterThan(
      parseFloat(section.ownerDocument.defaultView!.getComputedStyle(section).fontSize),
    );
    await expect(canvas.getByRole("group", { name: "Record actions" })).toContainElement(
      canvas.getByRole("button", { name: "Review evidence" }),
    );
    await expect(canvas.getByLabelText("Application facts")).toBeVisible();
    await expect(canvas.getByRole("complementary", { name: "Application review context" })).toBeVisible();
    // Person portraits are circles (owner decision, December 6, 2026); other surfaces stay square.
    await expect(getComputedStyle(portrait).borderRadius).not.toBe("0px");
    await expect(portrait.getBoundingClientRect().width).toBe(portrait.getBoundingClientRect().height);
  },
};

export const CompactRecordFacts: Story = {
  render: () => (
    <div className="grid max-w-4xl gap-6 bg-background p-5 sm:grid-cols-2 sm:p-8">
      <div className="border bg-card p-5">
        <h2 className="mb-4 font-semibold">Program record</h2>
        <RecordFacts
          label="Program metadata"
          items={[
            { label: "Site", value: "Westside Learning Center" },
            { label: "Program", value: "After-school digital skills" },
            { label: "Dates", value: "January through March" },
            { label: "Availability", value: <StatusBadge tone="attention">Pending authorization</StatusBadge> },
          ]}
        />
      </div>
      <div className="border bg-card p-5">
        <h2 className="mb-4 font-semibold">Action record</h2>
        <RecordFacts
          label="Action metadata"
          columns={3}
          items={[
            { label: "Type", value: "Evidence review" },
            { label: "Priority", value: "High" },
            { label: "Due", value: "Not scheduled" },
          ]}
        />
      </div>
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByLabelText("Program metadata")).toBeVisible();
    await expect(canvas.getByLabelText("Action metadata")).toHaveClass("sm:grid-cols-3");
  },
};

export const SchoolDayEvidenceTiles: Story = {
  render: () => (
    <div className="max-w-3xl bg-background p-5 sm:p-8">
      <h2 className="text-lg font-semibold">First-day verification preview</h2>
      <p className="mt-2 text-sm text-muted-foreground">
        These example values are not attendance, supervised presence, opening approval or custody release.
      </p>
      <RecordFacts
        label="School-day verification evidence"
        variant="tiles"
        columns={3}
        className="mt-4 gap-2"
        items={[
          { id: "expected", label: "Expected onsite", value: "Yes" },
          { id: "staffing", label: "Reviewed staffing plan", value: "Ready" },
          { id: "attendance", label: "Observed attendance", value: "Not yet observable" },
        ]}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const facts = canvas.getByLabelText("School-day verification evidence");
    await expect(facts).toHaveClass("sm:grid-cols-3");
    await expect(canvas.getByText("Not yet observable")).toBeVisible();
    await expect(canvas.getByText(/These example values are not attendance/)).toBeVisible();
  },
};

export const IdentityHeaderFamily: Story = {
  render: () => (
    <main className="space-y-8 bg-background p-4 sm:p-8">
      <RecordHeader
        title="Jordan Williams"
        subtitle="Instructor · Central Learning Center"
        identity={{ kind: "person", imageSrc: examplePortrait }}
        metadata={[{ label: "Specialty", value: "Digital skills" }]}
        summary={[{ id: "classes", label: "Current Classes", value: "4", detail: "Current term" }]}
        actions={<Button>Schedule meeting</Button>}
      />
      <RecordHeader
        title="AI & Digital Skills"
        subtitle="Four-session community learning program"
        identity={{ kind: "class", imageSrc: exampleClassArtwork }}
        status={<StatusBadge>Scheduled</StatusBadge>}
      />
      <RecordHeader
        title="Central Community Learning"
        subtitle="Community learning network"
        identity={{ kind: "organization", imageSrc: exampleOrganizationMark }}
      />
      <RecordHeader
        title="North Learning Center"
        subtitle="Physical learning site · Pacific time"
        identity={{ kind: "site", imageSrc: exampleSiteArtwork }}
      />
      <RecordHeader title="Digital skills" identity={{ kind: "program" }} />
      <RecordHeader title="Community open house" identity={{ kind: "event" }} />
      <RecordHeader title="Digital skills study circle" identity={{ kind: "study-group" }} />
    </main>
  ),
  play: async ({ canvasElement }) => {
    const headers = [...canvasElement.querySelectorAll("header")];
    await expect(headers).toHaveLength(7);
    for (const header of headers) {
      const image = header.querySelector("[data-record-identity]")!;
      const heading = header.querySelector("h1")!;
      await expect(image).toBeVisible();
      await expect(image.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      const direction = getComputedStyle(header).direction;
      const imageRect = image.getBoundingClientRect();
      const headingRect = heading.getBoundingClientRect();
      if (header.clientWidth >= 500) {
        await expect(
          direction === "rtl" ? imageRect.left >= headingRect.right : imageRect.right <= headingRect.left,
        ).toBe(true);
      }
    }
  },
};

export const BrandedClassProfile: Story = {
  render: () => (
    <div className="bg-background p-5 sm:p-8">
      <RecordHeader
        title="Wellness 101"
        breadcrumbs={<BackNavigation onBack={() => {}} />}
        presentation="profile"
        coverImageSrc={exampleSiteArtwork}
        brandAccent="#24495a"
        coverFocalPoint={{ x: 65, y: 35 }}
        coverEditorial="Build everyday wellness habits."
        identity={{ kind: "class", imageSrc: exampleClassArtwork }}
        subtitle={
          <>
            By{" "}
            <RecordAttribution
              name="South Hayward Community University"
              href="#shcu"
              imageSrc={exampleOrganizationMark}
            />
          </>
        }
        actions={<Button>Register</Button>}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    await expect(canvas.getByRole("heading", { name: "Wellness 101" })).toBeVisible();
    const institution = canvas.getByRole("link", { name: "South Hayward Community University" });
    await expect(institution).toHaveAttribute("href", "#shcu");
    await institution.focus();
    await expect(institution).toHaveFocus();
    await expect(canvas.getByRole("button", { name: "Register" })).toBeVisible();
    const back = canvas.getByRole("button", { name: /^Back$/ });
    await expect(back).toBeVisible();
    await expect(back.closest("nav")).toBeInTheDocument();
    await expect(back.closest('[role="group"]')).toBeNull();
    const header = back.closest("header")!;
    const cover = header.querySelector<HTMLImageElement>("[data-record-cover] img")!;
    await expect(cover).toBeVisible();
    await expect(cover).toHaveAttribute("alt", "");
    await expect(cover.style.objectPosition).toBe("65% 35%");
    // The cover carries the brand, spans the whole box, and the back link sits above it.
    await expect(header.querySelector("[data-record-brand-accent]")).toBeNull();
    const box = cover.closest("[data-record-cover]")!.parentElement!;
    await expect(Math.abs(cover.getBoundingClientRect().width - box.clientWidth)).toBeLessThanOrEqual(1);
    await expect(back.getBoundingClientRect().bottom).toBeLessThanOrEqual(box.getBoundingClientRect().top);
    await expect(canvas.getByText("Build everyday wellness habits.")).toBeVisible();
    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);
    const actions = canvas.getByRole("group", { name: "Record actions" });
    await expect(actions).toContainElement(canvas.getByRole("button", { name: "Register" }));
    await expect(["flex-end", "end", "flow-end"]).toContain(getComputedStyle(actions).justifyContent);
    // An unavailable decorative cover must not leave a broken image or hide identity/actions.
    await fireEvent.error(cover);
    await expect(header.querySelector("[data-record-cover]")).toBeNull();
    const accent = header.querySelector<HTMLElement>("[data-record-brand-accent]")!;
    await expect(accent).toHaveAttribute("aria-hidden", "true");
    await expect(accent.style.backgroundColor).toBe("rgb(36, 73, 90)");
    await expect(canvas.getByText("Build everyday wellness habits.")).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Wellness 101" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Register" })).toBeVisible();
  },
};

export const NarrowPageHeader: Story = {
  render: () => (
    <div className="w-72 max-w-full bg-background">
      <PageHeader
        presentation="collection"
        title="Community learning opportunities and professional development"
        subtitle="Find courses, classes and events."
        breadcrumbs={<BackNavigation onBack={() => {}} />}
        actions={
          <>
            <Button variant="outline">Filters</Button>
            <Button>Create class</Button>
          </>
        }
      />
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const heading = canvas.getByRole("heading", { level: 1 });
    const header = heading.closest("header")!;
    const actions = header.querySelector("[data-header-actions]")!;
    await expect(header).toHaveAttribute("data-header-presentation", "collection");
    const back = canvas.getByRole("button", { name: "Back" });
    await expect(canvas.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    await expect(back.closest("nav")).toBeInTheDocument();
    await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);
    await expect(actions.getBoundingClientRect().top).toBeGreaterThanOrEqual(heading.getBoundingClientRect().bottom);
    await expect(canvasElement.querySelectorAll("[data-header-actions]")).toHaveLength(1);
    await expect(["flex-end", "end", "flow-end"]).toContain(getComputedStyle(actions).justifyContent);
    await canvas.getByRole("button", { name: "Create class" }).focus();
    await expect(canvas.getByRole("button", { name: "Create class" })).toHaveFocus();
  },
};

export const FocusedPageHeader: Story = {
  render: () => (
    <div className="w-80 max-w-full bg-background">
      <PageHeader
        presentation="focused"
        title="Introduction to artificial intelligence"
        breadcrumbs={<BackNavigation onBack={() => {}} label="Class overview" />}
        actions={<Button>Get help</Button>}
      />
    </div>
  ),
  play: async ({ canvas }) => {
    const heading = canvas.getByRole("heading", { level: 1 });
    await expect(heading).toHaveAttribute("data-variant", "record");
    await expect(heading.closest("header")).toHaveAttribute("data-header-presentation", "focused");
    const back = canvas.getByRole("button", { name: "Class overview" });
    await expect(back.closest("nav")).toBeInTheDocument();
    await expect(canvas.getByRole("button", { name: "Get help" })).toBeVisible();
  },
};

export const ProfileVisualFamily: Story = {
  render: () => (
    <div className="grid gap-[var(--space-section)] bg-background p-[var(--space-standard)]">
      <article>
        <RecordHeader
          presentation="profile"
          title="Jordan Williams"
          subtitle="Instructor · Digital literacy and responsible AI"
          identity={{ kind: "person", imageSrc: examplePortrait }}
          metadata={[{ label: "Teaching location", value: "Central Learning Center" }]}
          actions={<Button>Schedule meeting</Button>}
        />
      </article>
      <article>
        <RecordHeader
          presentation="profile"
          title="South Hayward Community University"
          subtitle="Community learning institution"
          identity={{ kind: "organization", imageSrc: exampleOrganizationMark }}
          coverImageSrc={exampleShcuCover}
          brandAccent="#18364b"
          actions={<Button variant="outline">Follow</Button>}
        />
      </article>
      <article>
        <RecordHeader
          presentation="profile"
          title="Practical digital skills"
          subtitle="Introductory course"
          identity={{ kind: "course", imageSrc: exampleClassArtwork }}
          coverImageSrc={exampleShcuCover}
          coverEditorial="Build confidence with everyday technology."
          actions={<Button>Enroll</Button>}
        />
      </article>
      <article>
        <RecordHeader presentation="profile" title="Alex Morgan" subtitle="Learner" identity={{ kind: "person" }} />
      </article>
      <article>
        <RecordHeader
          presentation="profile"
          title="Community open house"
          subtitle="Hosted by Central Learning Center"
          identity={{ kind: "event", date: { month: "Jan", day: "16" } }}
          metadata={[
            { label: "Date", value: "Saturday, January 16" },
            { label: "Time", value: "10 AM" },
            { label: "Venue", value: "Central Learning Center" },
          ]}
          actions={<Button>Register</Button>}
        />
      </article>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const headers = [...canvasElement.querySelectorAll("header")];
    await expect(headers).toHaveLength(5);
    for (const header of headers) {
      await expect(header.querySelectorAll("h1")).toHaveLength(1);
      await expect(header.scrollWidth).toBeLessThanOrEqual(header.clientWidth + 1);
    }
    await expect(headers[1].querySelector("[data-record-cover] img")).toBeVisible();
    await expect(headers[2].querySelector("[data-record-editorial]")).toBeVisible();
    await expect(headers[3].querySelector("[data-record-cover]")).toBeNull();
    await expect(headers[4]).toHaveTextContent("Saturday, January 16");
    const date = headers[4].querySelector("[data-record-date]")!;
    await expect(date).toHaveTextContent("Jan16");
    await expect(date).toHaveAttribute("aria-hidden", "true");
  },
};

export const RichEntityCards: Story = {
  render: () => (
    <div className="grid gap-4 bg-background p-5 sm:grid-cols-2">
      <EntityCard
        title="Wellness 101"
        eyebrow="Class"
        href="#wellness"
        leading={<Avatar name="Wellness 101" shape="square" fallbackIcon="class" />}
        subtitle={
          <RecordAttribution
            name="South Hayward Community University"
            href="#institution"
            imageSrc={exampleOrganizationMark}
          />
        }
        facts={[
          { label: "When", value: "December 16 · 10 AM" },
          { label: "Format", value: "In person · Free" },
        ]}
        actions={
          <Button variant="outline" size="sm">
            Save class
          </Button>
        }
      >
        Explore practical approaches to everyday wellness.
      </EntityCard>
      <PersonCard
        name="Jordan Williams"
        eyebrow="Instructor"
        href="#teacher"
        photoSrc={examplePortrait}
        roles={["Community educator"]}
        meta="3 public classes"
      >
        Explore this educator's teaching portfolio and areas of expertise.
      </PersonCard>
      <EntityCard
        title="Community open house"
        eyebrow="Event"
        href="#event"
        leading={<Avatar name="Community open house" shape="square" fallbackIcon="calendar" />}
        facts={[
          { label: "When", value: "December 12 · 10 AM" },
          { label: "Where", value: "Main hall" },
        ]}
      >
        Meet instructors and explore upcoming programs.
      </EntityCard>
      <EntityCard
        title="Community Learning Center"
        eyebrow="Learning site"
        href="#site"
        leading={<Avatar name="Community Learning Center" shape="square" photoSrc={exampleSiteArtwork} />}
        meta="5 public classes"
      >
        A local community learning destination.
      </EntityCard>
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: /^Wellness 101$/ })).toBeVisible();
    await expect(canvas.getByRole("link", { name: /^South Hayward Community University$/ })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Save class" })).toBeVisible();
    const footer = canvasElement.querySelector("[data-entity-card-actions]");
    await expect(footer).not.toBeNull();
    await expect(["flex-end", "flow-end", "end"]).toContain(getComputedStyle(footer!).justifyContent);
    await expect(canvasElement.querySelector("a a, a button")).toBeNull();
  },
};

/** Save and share share the bottom row with the main command, so the title starts on the top line. */
export const CardWithSecondaryActions: Story = {
  render: () => (
    <div className="bg-background p-5">
      <CardCollection>
        {[undefined, exampleClassArtwork].map((cover, index) => (
          <EntityCard
            key={index}
            title="Making sense of Social Security"
            href="#class"
            subtitle="Community Learning Network"
            coverImageSrc={cover}
            leading={!cover && <Avatar name="Class" shape="square" fallbackIcon="class" />}
            meta={cover && "Matches your learning goals"}
            headerActions={
              <>
                <Button variant="ghost" size="icon" aria-label="Save for later">
                  <ProductIcon name="favorite" />
                </Button>
                <Button variant="ghost" size="icon" aria-label="Share class">
                  <ProductIcon name="share" />
                </Button>
              </>
            }
            actions={<Button>Register</Button>}
          />
        ))}
      </CardCollection>
    </div>
  ),
  play: async ({ canvasElement }) => {
    for (const card of canvasElement.querySelectorAll("[data-entity-card]")) {
      const title = card.querySelector("h3")!.getBoundingClientRect();
      const media = card.querySelector("[data-card-media]")?.getBoundingClientRect();
      const top = media?.bottom ?? card.getBoundingClientRect().top;
      await expect(title.top - top).toBeLessThanOrEqual(20);
      const save = card.querySelector('[aria-label="Save for later"]')!.getBoundingClientRect();
      const register = [...card.querySelectorAll("button")].at(-1)!.getBoundingClientRect();
      await expect(save.top).toBeGreaterThan(title.bottom);
      await expect(Math.abs(save.bottom - register.bottom)).toBeLessThanOrEqual(1);
      await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
    }
  },
};

export const CompactResumeCard: Story = {
  render: () => (
    <EntityCard
      title="Community Health Education"
      subtitle="Community University"
      href="#personal-learning/classes/demo-health?lesson=community-resources"
      openLabel="Continue"
      leading={<Avatar name="Community Health Education" shape="square" fallbackIcon="class" />}
      status={<StatusBadge tone="info">Scheduled</StatusBadge>}
      orientation="horizontal"
      size="sm"
      navigation="card"
    >
      <p>Next: Community resources</p>
      <DashboardProgress label="Community Health Education progress" value={1} max={3} showLabel={false} />
    </EntityCard>
  ),
  play: async ({ canvas, canvasElement }) => {
    await expect(canvas.getByRole("link", { name: /Continue.*Community Health Education/ })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Community Health Education" })).toBeVisible();
    await expect(canvas.queryByText("Community Health Education progress")).not.toBeInTheDocument();
    await expect(canvas.getByRole("progressbar", { name: "Community Health Education progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.getByText("33%")).toBeVisible();
    await expect(canvas.getByText("Scheduled")).toBeVisible();
    await expect(canvasElement.querySelector("a a, a button")).toBeNull();
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
  },
};

export const EnrolledClassCard: Story = {
  render: () => (
    <EnrolledClassCardComponent
      onOpen={() => {}}
      item={{
        id: "demo-community",
        title: "Community Health Education",
        organization: "Community University",
        openAllowed: true,
        href: "#/personal-learning/classes/demo-community",
        resumeHref: "#/personal-learning/classes/demo-community?lesson=community-resources",
        instructors: ["Riley James"],
        next: "Community resources",
        delivery: "Hybrid",
        progress: { value: 1, max: 3, description: "1 of 3 activities completed" },
      }}
    />
  ),
  play: async ({ canvas, canvasElement }) => {
    const link = canvas.getByRole("link", { name: /Continue.*Community Health Education/ });
    await expect(link).toHaveAttribute("href", "#/personal-learning/classes/demo-community?lesson=community-resources");
    await expect(canvas.getByRole("heading", { name: "Community Health Education" })).toBeVisible();
    await expect(canvas.getByText("Riley James", { exact: true })).toBeVisible();
    await expect(canvas.getByText("Community resources")).toBeVisible();
    await expect(canvas.getByText("1 of 3 activities completed")).toBeVisible();
    await expect(canvas.getByText("33%")).toBeVisible();
    const metadata = canvas.getByText("Hybrid");
    await expect(metadata).toBeVisible();
    await expect(metadata.parentElement?.querySelector("svg")).not.toBeNull();
    await expect(canvas.queryByText("Community Health Education progress")).not.toBeInTheDocument();
    await expect(canvas.getByRole("progressbar", { name: "Community Health Education progress" })).toHaveAttribute(
      "aria-valuenow",
      "1",
    );
    await expect(canvas.queryByRole("button")).not.toBeInTheDocument();
    await expect(canvasElement.querySelector("a a, a button")).toBeNull();
  },
};

export const CanonicalCardMatrix: Story = {
  render: () => (
    <div className="space-y-6 bg-background p-4">
      {(["vertical", "horizontal", "square"] as const).map((shape) => (
        <section key={shape} aria-label={shape} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {(["sm", "md", "lg", "xl"] as const).map((size) => (
            <PersonCard
              key={size}
              name={shape + " " + size}
              roles={["Learner", "Volunteer"]}
              orientation={shape === "horizontal" ? "horizontal" : "vertical"}
              shape={shape === "square" ? "square" : "auto"}
              size={size}
              actions={<Button size="sm">View profile</Button>}
            />
          ))}
        </section>
      ))}
    </div>
  ),
  play: async ({ canvasElement }) => {
    const cards = [...canvasElement.querySelectorAll("[data-card-size]")];
    await expect(cards).toHaveLength(12);
    for (const card of cards) {
      const footer = card.querySelector("[data-card-footer]")!;
      const button = footer.querySelector("button")!;
      await expect(button).toBeVisible();
      await expect(["flex-end", "flow-end", "end"]).toContain(getComputedStyle(footer).justifyContent);
      await expect(button.getBoundingClientRect().right).toBeLessThanOrEqual(card.getBoundingClientRect().right);
      await expect(card.querySelector("a button, a a")).toBeNull();
    }
  },
};

export const SparseCardCollection: Story = {
  render: () => (
    <div className="space-y-4 bg-background p-4">
      <CardCollection label="One person">
        <PersonCard name="Jordan Williams" roles={["Faculty"]} />
      </CardCollection>
      <CardCollection label="Two people">
        <PersonCard name="Jordan Williams" roles={["Faculty"]} />
        <PersonCard name="Riley James" roles={["Learner"]} />
      </CardCollection>
    </div>
  ),
  play: async ({ canvasElement }) => {
    const collections = canvasElement.querySelectorAll("[data-card-collection]");
    const first = collections[0].firstElementChild!;
    const second = collections[1].firstElementChild!;
    await expect(first.getBoundingClientRect().width).toBe(second.getBoundingClientRect().width);
    await expect(first.getBoundingClientRect().width).toBeLessThanOrEqual(304);
  },
};

export const CardInNarrowContainer: Story = {
  render: () => (
    <div className="w-64 max-w-full bg-background">
      <EntityCard
        orientation="horizontal"
        size="md"
        title="Learning opportunity"
        visual={<span>Artwork</span>}
        actions={<Button>Enroll</Button>}
      />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const card = canvasElement.querySelector("[data-entity-card]")!;
    const media = card.querySelector("[data-card-media]")!;
    const footer = card.querySelector("[data-card-footer]")!;
    await expect(footer.getBoundingClientRect().top).toBeGreaterThanOrEqual(media.getBoundingClientRect().bottom);
    await expect(card.scrollWidth).toBeLessThanOrEqual(card.clientWidth);
  },
};

export const CollectionArrangements: Story = {
  render: () => (
    <div className="space-y-6 bg-background p-4">
      {(["bounded", "fill", "shelf", "featured", "list", "ranked"] as const).map((arrangement) => (
        <section key={arrangement} aria-label={arrangement}>
          <CardCollection arrangement={arrangement} size="sm" label={arrangement + " collection"}>
            {["Learner", "Faculty", "Guardian", "Trustee", "Executive"].map((role, index) => (
              <PersonCard
                key={role}
                name={role + " with an intentionally long display name"}
                roles={[role]}
                size="sm"
                meta={arrangement === "ranked" ? "Rank " + (index + 1) : undefined}
                actions={
                  <Button size="sm" aria-label={"View profile of " + role}>
                    View profile
                  </Button>
                }
              />
            ))}
          </CardCollection>
        </section>
      ))}
    </div>
  ),
  play: async ({ canvas, canvasElement }) => {
    const collections = [...canvasElement.querySelectorAll("[data-card-arrangement]")];
    await expect(collections).toHaveLength(6);
    const shelf = canvas.getByRole("region", { name: "shelf collection" });
    shelf.focus();
    await expect(shelf).toHaveFocus();
    await expect(canvas.getByRole("list", { name: "ranked collection" }).children).toHaveLength(5);
    for (const collection of collections) {
      await expect(collection.querySelectorAll("[data-entity-card]")).toHaveLength(5);
      await expect(collection.querySelector("a a, a button")).toBeNull();
      const arrangement = collection.getAttribute("data-card-arrangement");
      const cards = [...collection.querySelectorAll("[data-entity-card]")];
      if (collection !== shelf) {
        await expect(collection.scrollWidth).toBeLessThanOrEqual(collection.clientWidth + 1);
      } else if (collection.clientWidth < 600) {
        await expect(collection.scrollWidth).toBeGreaterThan(collection.clientWidth);
      }
      if (arrangement === "featured") {
        await expect(cards[0].getBoundingClientRect().width).toBeGreaterThanOrEqual(collection.clientWidth - 1);
      }
      if (arrangement === "list" || arrangement === "ranked") {
        for (const card of cards) {
          await expect(card.getBoundingClientRect().width).toBeGreaterThanOrEqual(collection.clientWidth - 1);
        }
      }
      if (arrangement === "bounded") {
        await expect(cards[0].getBoundingClientRect().width).toBeLessThanOrEqual(224);
      }
    }
  },
};
