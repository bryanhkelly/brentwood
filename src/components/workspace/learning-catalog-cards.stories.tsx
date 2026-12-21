import { useState, type ReactNode } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  CurriculumCard,
  DirectoryTable,
  DiscoveryCollection,
  DiscoveryPage,
  EmptyState,
  Link,
  OpportunityCard,
  ProgramCard,
  StatusBadge,
} from "../../index";

const meta = {
  title: "07 Product pages/Shared/Learning catalog cards",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

type View = "cards" | "list";
const network = { name: "Community Learning Network" };

const titleLink = (title: string, href: string) => (
  <Link variant="entity" href={href}>
    {title}
  </Link>
);

function useSaved() {
  const [saved, setSaved] = useState<readonly string[]>([]);
  return {
    isSaved: (id: string) => saved.includes(id),
    toggle: (id: string) =>
      setSaved((value) => (value.includes(id) ? value.filter((item) => item !== id) : [...value, id])),
  };
}

/** Search and view state shared by every catalog story; the stories filter by title only. */
function useCatalog<T extends { title: string }>(rows: readonly T[]) {
  const [query, setQuery] = useState("");
  const [view, setView] = useState<View>("cards");
  const visible = rows.filter((row) => row.title.toLowerCase().includes(query.trim().toLowerCase()));
  return { query, setQuery, view, setView, visible };
}

function searchControls(
  catalog: { query: string; setQuery: (value: string) => void; visible: readonly unknown[] },
  noun: { one: string; many: string; label: string; placeholder: string },
) {
  return {
    query: catalog.query,
    onQueryChange: catalog.setQuery,
    searchLabel: noun.label,
    searchPlaceholder: noun.placeholder,
    onFilterChange: () => undefined,
    resultCount: catalog.visible.length,
    resultCountLabel: (count: number) => (count === 1 ? `1 ${noun.one}` : `${count} ${noun.many}`),
    clearLabel: "Clear search",
    onClear: () => catalog.setQuery(""),
    filtersLabel: "Filters",
    filtersDialogLabel: `Filter ${noun.many}`,
    showResultsLabel: (count: number) => `Show ${count} results`,
  };
}

function caption(count: number, one: string, many: string): string {
  return count === 1 ? `1 ${one}` : `${count} ${many}`;
}

const noMatches = (title: string): ReactNode => (
  <EmptyState kind="matches" presentation="region" title={title} description="Try another title." />
);

const opportunities = [
  {
    id: "ai",
    title: "AI & Digital Skills",
    org: "Community Learning Network",
    admission: "Direct registration",
    description: "Four-session community learning program.",
    delivery: "Facilitated",
    site: "Community Learning Center",
  },
  {
    id: "nli",
    title: "National Leadership Initiative",
    org: "National Denomination",
    admission: "Direct registration",
    description: "One-hour leadership development; no physical learning center required.",
    delivery: "Self-paced",
    site: "Online national program",
  },
  {
    id: "fw",
    title: "Financial Wellness",
    org: "Community Learning Network",
    admission: "Direct registration",
    description: "Free community workshop series.",
    delivery: "In person",
    site: "Community Learning Center",
    faculty: "Jordan Reed",
  },
  {
    id: "toa",
    title: "Technology for Older Adults",
    org: "Community Learning Network",
    admission: "Direct registration",
    description: "Six sessions for everyday digital confidence.",
    delivery: "In person",
    site: "Community Learning Center",
    faculty: "Casey Morgan",
  },
  {
    id: "asl",
    title: "After-School Learning",
    org: "Community Learning Network",
    admission: "Guardian consent",
    description: "Grades 6–12; guardian registration and consent required.",
    delivery: "In person",
    site: "Community Learning Center",
  },
  {
    id: "ira",
    title: "Understanding IRA Rollovers",
    org: "Community Learning Network",
    admission: "Direct registration",
    description: "A free introductory workshop about retirement account rollover options, with time for questions.",
    schedule: "Wed, Dec 9, 2026 · 10:00 AM – 11:00 AM Pacific",
    delivery: "Online",
    site: "Online",
  },
] as const;

function DiscoverExample() {
  const catalog = useCatalog(opportunities);
  const saved = useSaved();
  return (
    <DiscoveryPage title="Discover" subtitle="Explore available learning opportunities.">
      <DiscoveryCollection
        title="Learning opportunities"
        search={searchControls(catalog, {
          one: "learning opportunity",
          many: "learning opportunities",
          label: "Find a class",
          placeholder: "Class, topic or institution",
        })}
        empty={noMatches("No learning opportunities match")}
        view={{
          value: catalog.view,
          onValueChange: catalog.setView,
          list: (
            <DirectoryTable
              label="Learning opportunities"
              caption={caption(catalog.visible.length, "learning opportunity", "learning opportunities")}
              rows={catalog.visible}
              rowKey={(row) => row.id}
              rowLabel={(row) => row.title}
              columns={[
                { id: "title", title: "Opportunity", render: (row) => titleLink(row.title, `#${row.id}`) },
                { id: "org", title: "Provider", render: (row) => row.org },
                {
                  id: "admission",
                  title: "Admission",
                  render: (row) => <StatusBadge tone="info">{row.admission}</StatusBadge>,
                },
                {
                  id: "schedule",
                  title: "Schedule",
                  render: (row) => ("schedule" in row ? row.schedule : "Not published"),
                },
                { id: "delivery", title: "Delivery", render: (row) => row.delivery },
                { id: "price", title: "Price", render: () => "Free" },
                { id: "site", title: "Location", render: (row) => row.site },
              ]}
              rowActionsPresentation="menu"
              rowActions={[{ id: "open", label: "View opportunity", allowed: () => true, onClick: () => undefined }]}
            />
          ),
        }}
      >
        {catalog.visible.map((item) => (
          <OpportunityCard
            key={item.id}
            title={item.title}
            href={`#${item.id}`}
            provider={{ name: item.org }}
            status={{ label: item.admission, tone: "info" }}
            description={item.description}
            schedule={"schedule" in item ? item.schedule : undefined}
            delivery={item.delivery}
            price="Free"
            location={item.site}
            people={"faculty" in item ? [{ name: item.faculty }] : undefined}
            saved={saved.isSaved(item.id)}
            onToggleSaved={() => saved.toggle(item.id)}
            onShare={() => undefined}
          />
        ))}
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

const listings = [
  {
    id: "ira",
    title: "Understanding IRA Rollovers",
    supplier: "Cedar Learning Center",
    revision: 2,
    units: 1,
    description: "A free introductory workshop about retirement account rollover options.",
    subject: "Adult learners · Retirement",
    price: "USD 120 per class",
    license: "License through Dec 31, 2027",
  },
  {
    id: "ss",
    title: "Making Sense of Social Security",
    supplier: "Cedar Learning Center",
    revision: 4,
    units: 3,
    description: "Social Security basics and questions to consider when planning retirement.",
    subject: "Adult learners · Retirement",
    price: "Free",
    license: "No fixed license end",
  },
  {
    id: "civics",
    title: "Civic Participation Workshop",
    supplier: "Riverside Adult School",
    revision: 2,
    units: 2,
    description: "How local government works and how to take part in public meetings.",
    subject: "Adult learners · Civics",
    price: "USD 60 per class",
    license: "License through Mar 31, 2028",
  },
  {
    id: "esl",
    title: "Conversational English Circles",
    supplier: "Riverside Adult School",
    revision: 6,
    units: 10,
    description: "Weekly guided conversation practice for English language learners.",
    subject: "Adult learners · ESL",
    price: "Free",
    license: "No fixed license end",
  },
] as const;

function MarketplaceExample() {
  const catalog = useCatalog(listings);
  return (
    <DiscoveryPage title="Marketplace" subtitle="Curriculum other organizations offer to yours.">
      <DiscoveryCollection
        title="Curriculum listings"
        search={searchControls(catalog, {
          one: "listing",
          many: "listings",
          label: "Find curriculum",
          placeholder: "Title, subject or supplier",
        })}
        empty={noMatches("No listings match")}
        view={{
          value: catalog.view,
          onValueChange: catalog.setView,
          list: (
            <DirectoryTable
              label="Curriculum listings"
              caption={caption(catalog.visible.length, "listing", "listings")}
              rows={catalog.visible}
              rowKey={(row) => row.id}
              rowLabel={(row) => row.title}
              columns={[
                { id: "title", title: "Curriculum", render: (row) => titleLink(row.title, `#listing-${row.id}`) },
                { id: "supplier", title: "Supplier", render: (row) => row.supplier },
                { id: "subject", title: "Subject", render: (row) => row.subject },
                { id: "version", title: "Version", render: (row) => String(row.revision) },
                { id: "units", title: "Units", render: (row) => String(row.units) },
                { id: "price", title: "Price", render: (row) => row.price },
                { id: "license", title: "License", render: (row) => row.license },
              ]}
              rowActionsPresentation="menu"
              rowActions={[{ id: "open", label: "View listing", allowed: () => true, onClick: () => undefined }]}
            />
          ),
        }}
      >
        {catalog.visible.map((item) => (
          <CurriculumCard
            key={item.id}
            title={item.title}
            href={`#listing-${item.id}`}
            provider={{ name: item.supplier }}
            status={{ label: "Available to license", tone: "info" }}
            revision={item.revision}
            unitCount={item.units}
            description={item.description}
            subject={item.subject}
            price={item.price}
            updated={item.license}
            actionLabel="View listing"
          />
        ))}
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

const curriculum = [
  {
    id: "ai",
    title: "AI & Digital Skills",
    code: "CLN-AI-101",
    revision: 3,
    units: 4,
    state: "Published",
    description: "Four-session community learning program on everyday AI tools.",
    subject: "Adult learners · Digital literacy",
    price: "Free",
    updated: "Dec 18, 2026",
  },
  {
    id: "fw",
    title: "Financial Wellness",
    code: "CLN-FW-110",
    revision: 1,
    units: 6,
    state: "Draft",
    description: "Budgeting, credit and saving workshops for community sites.",
    subject: "Adult learners · Personal finance",
    updated: "Dec 12, 2026",
  },
  {
    id: "as",
    title: "After-School Learning",
    code: "CLN-AS-060",
    revision: 2,
    units: 12,
    state: "Published",
    description: "Grades 6–12 enrichment units with guardian-facing summaries.",
    subject: "Grades 6–12 · Enrichment",
    price: "Free",
    updated: "Nov 30, 2026",
  },
] as const;

const stateTone = (state: string) => (state === "Published" ? "success" : "neutral");

function CurriculumExample() {
  const catalog = useCatalog(curriculum);
  const saved = useSaved();
  return (
    <DiscoveryPage
      title="Curriculum"
      subtitle="Curriculum your organization authors and publishes, and curriculum you can add from the marketplace."
      actions={<Button>Create curriculum</Button>}
    >
      <DiscoveryCollection
        title="Your curriculum"
        search={searchControls(catalog, {
          one: "curriculum",
          many: "curriculums",
          label: "Find curriculum",
          placeholder: "Title or code",
        })}
        empty={noMatches("No curriculum matches")}
        view={{
          value: catalog.view,
          onValueChange: catalog.setView,
          list: (
            <DirectoryTable
              label="Your curriculum"
              caption={caption(catalog.visible.length, "curriculum", "curriculums")}
              rows={catalog.visible}
              rowKey={(row) => row.id}
              rowLabel={(row) => row.title}
              columns={[
                { id: "title", title: "Curriculum", render: (row) => titleLink(row.title, `#curriculum-${row.id}`) },
                { id: "code", title: "Code", render: (row) => row.code },
                {
                  id: "state",
                  title: "Status",
                  render: (row) => <StatusBadge tone={stateTone(row.state)}>{row.state}</StatusBadge>,
                },
                { id: "version", title: "Version", render: (row) => String(row.revision) },
                { id: "units", title: "Units", render: (row) => String(row.units) },
                { id: "updated", title: "Updated", render: (row) => row.updated },
              ]}
              rowActionsPresentation="menu"
              rowActions={[{ id: "open", label: "Open curriculum", allowed: () => true, onClick: () => undefined }]}
            />
          ),
        }}
      >
        {catalog.visible.map((item) => (
          <CurriculumCard
            key={item.id}
            title={item.title}
            href={`#curriculum-${item.id}`}
            provider={network}
            status={{ label: item.state, tone: stateTone(item.state) }}
            code={item.code}
            revision={item.revision}
            unitCount={item.units}
            description={item.description}
            subject={item.subject}
            price={"price" in item ? item.price : undefined}
            updated={"Updated " + item.updated}
            actionLabel="Open curriculum"
            saved={saved.isSaved(item.id)}
            onToggleSaved={() => saved.toggle(item.id)}
            onShare={() => undefined}
          />
        ))}
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

const programs = [
  {
    id: "older-adults",
    title: "Technology for Older Adults",
    state: "Published",
    kind: "Community series · Noncredit",
    offerings: 2,
    classes: 6,
    description: "Six sessions for everyday digital confidence.",
    delivery: "In person",
    price: "Free",
    location: "Community Learning Center",
  },
  {
    id: "leadership",
    title: "National Leadership Initiative",
    state: "Published",
    kind: "Professional development",
    offerings: 1,
    classes: 1,
    description: "One-hour leadership development; no physical learning center required.",
    delivery: "Self-paced",
    price: "Free",
    location: "Online national program",
  },
  {
    id: "health",
    title: "Community Health Education",
    state: "Draft",
    kind: "Community series",
    offerings: 0,
    classes: 0,
    description: "General community health education; no medical records.",
    delivery: "Facilitated",
    location: "Community University",
  },
] as const;

function ProgramsExample() {
  const catalog = useCatalog(programs);
  return (
    <DiscoveryPage
      title="Programs"
      subtitle="Your organization's programs, curriculum you can add, and where program work happens."
      actions={<Button>Create program</Button>}
    >
      <DiscoveryCollection
        title="Your programs"
        view={{
          value: catalog.view,
          onValueChange: catalog.setView,
          list: (
            <DirectoryTable
              label="Your programs"
              caption={caption(catalog.visible.length, "program", "programs")}
              rows={catalog.visible}
              rowKey={(row) => row.id}
              rowLabel={(row) => row.title}
              columns={[
                { id: "title", title: "Program", render: (row) => titleLink(row.title, `#program-${row.id}`) },
                {
                  id: "state",
                  title: "Status",
                  render: (row) => <StatusBadge tone={stateTone(row.state)}>{row.state}</StatusBadge>,
                },
                { id: "kind", title: "Kind", render: (row) => row.kind },
                { id: "offerings", title: "Offerings", render: (row) => String(row.offerings) },
                { id: "classes", title: "Classes", render: (row) => String(row.classes) },
                { id: "delivery", title: "Delivery", render: (row) => row.delivery },
                { id: "location", title: "Location", render: (row) => row.location },
              ]}
              rowActionsPresentation="menu"
              rowActions={[{ id: "open", label: "View program", allowed: () => true, onClick: () => undefined }]}
            />
          ),
        }}
      >
        {catalog.visible.map((item) => (
          <ProgramCard
            key={item.id}
            title={item.title}
            href={`#program-${item.id}`}
            provider={network}
            status={{ label: item.state, tone: stateTone(item.state) }}
            kind={item.kind}
            offeringCount={item.offerings}
            classCount={item.classes}
            description={item.description}
            delivery={item.delivery}
            price={"price" in item ? item.price : undefined}
            location={item.location}
          />
        ))}
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

/** Every card in a uniform collection renders at one size, whatever its text. */
async function expectOneCardSize(canvasElement: HTMLElement) {
  const sizes = new Set(
    [...canvasElement.querySelectorAll("[data-card-uniform]")].map((card) => {
      const box = card.getBoundingClientRect();
      return `${Math.round(box.width)}x${Math.round(box.height)}`;
    }),
  );
  await expect(sizes.size).toBe(1);
}

export const Discover: Story = {
  render: () => <DiscoverExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(6);
    await expectOneCardSize(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Save for later: Financial Wellness" }));
    await expect(canvas.getByRole("button", { name: "Remove saved opportunity: Financial Wellness" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await userEvent.click(canvas.getByRole("radio", { name: "List view" }));
    await expect(canvas.queryAllByRole("article")).toHaveLength(0);
    await expect(canvas.getByRole("table", { name: "Learning opportunities" })).toBeVisible();
    await expect(canvas.getByRole("link", { name: "Understanding IRA Rollovers" })).toHaveAttribute("href", "#ira");
    await userEvent.type(canvas.getByRole("searchbox", { name: "Find a class" }), "leadership");
    await expect(canvas.getAllByText("1 learning opportunity")[0]).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "Card view" }));
    await expect(canvas.getAllByRole("article")).toHaveLength(1);
  },
};

export const Marketplace: Story = {
  render: () => <MarketplaceExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(4);
    await expectOneCardSize(canvasElement);
    await expect(canvas.getByRole("link", { name: "View listing Understanding IRA Rollovers" })).toHaveAttribute(
      "href",
      "#listing-ira",
    );
  },
};

export const Curriculum: Story = {
  render: () => <CurriculumExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expectOneCardSize(canvasElement);
    await expect(canvas.getByText("CLN-AI-101 · Version 3 · 4 units")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "List view" }));
    await expect(canvas.getByRole("table", { name: "Your curriculum" })).toBeVisible();
    await userEvent.type(canvas.getByRole("searchbox", { name: "Find curriculum" }), "no match");
    await expect(canvas.getByText("No curriculum matches")).toBeVisible();
  },
};

/** A viewer with no page for a record still gets the same card, unlinked and without a primary action. */
export const WithoutDestination: Story = {
  render: () => (
    <DiscoveryPage title="Discover" subtitle="Published programs.">
      <DiscoveryCollection title="Published programs">
        <ProgramCard
          title="Technology for Older Adults"
          provider={network}
          status={{ label: "Published", tone: "success" }}
          kind="Community series"
          offeringCount={2}
          description="Six sessions for everyday digital confidence."
        />
        <ProgramCard
          title="National Leadership Initiative"
          provider={network}
          status={{ label: "Published", tone: "success" }}
          offeringCount={1}
        />
      </DiscoveryCollection>
    </DiscoveryPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(2);
    await expect(canvas.queryAllByRole("link")).toHaveLength(0);
    await expect(canvas.getByRole("heading", { name: "Technology for Older Adults" })).toBeVisible();
    await expectOneCardSize(canvasElement);
  },
};

export const Programs: Story = {
  render: () => <ProgramsExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getAllByRole("article")).toHaveLength(3);
    await expectOneCardSize(canvasElement);
    await expect(canvas.getByText("Community series · Noncredit · 2 offerings · 6 classes")).toBeVisible();
    await userEvent.click(canvas.getByRole("radio", { name: "List view" }));
    await expect(canvas.getByRole("table", { name: "Your programs" })).toBeVisible();
  },
};
