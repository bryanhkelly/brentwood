import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  Button,
  DiscoveryCollection,
  DiscoveryPage,
  EditorialFeature,
  EmptyState,
  EntityCard,
  PersonCard,
} from "../index";
import { exampleClassArtwork, exampleSiteArtwork } from "./fixtures/example-record-images";

const meta = { title: "07 Product pages/Shared/Discover", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const offerings = [
  {
    id: "digital",
    title: "Digital confidence for everyday life",
    provider: "South Hayward Community University",
    format: "Hybrid",
    site: "Hayward",
    detail: "Adult and older-adult learning · Free · Noncredit",
  },
  {
    id: "leadership",
    title: "Community leadership and collaborative facilitation",
    provider: "Cedar Learning Center",
    format: "Online",
    site: "Online",
    detail: "Professional development · USD 60 · Noncredit",
  },
  {
    id: "writing",
    title: "Intergenerational writing workshop",
    provider: "South Hayward Community University",
    format: "In person",
    site: "Hayward",
    detail: "Families and lifelong learners · Subsidized · Noncredit",
  },
] as const;

function Example() {
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("");
  const [sort, setSort] = useState("featured");
  const visible = offerings.filter(
    (offering) =>
      (!format || offering.format === format) &&
      `${offering.title} ${offering.provider}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  const clear = () => {
    setQuery("");
    setFormat("");
    setSort("featured");
  };
  return (
    <DiscoveryPage
      title="Discover learning"
      subtitle="Find classes, educators, institutions and community events."
      focused={!!(query || format)}
      browse={
        <EditorialFeature
          label="Featured learning"
          presentation="feature"
          headingLevel="h2"
          items={[
            {
              id: "community",
              title: "Learning shaped around your community",
              subtitle: "Explore a caller-selected collection of practical classes and local events.",
              publisher: "South Hayward Community University",
              imageSrc: exampleSiteArtwork,
              href: "#community",
              label: "Explore the collection",
            },
            {
              id: "educator",
              title: "Learn with independent educators",
              subtitle: "Professional identities and teaching portfolios remain portable across affiliations.",
              publisher: "Educator discovery",
              imageSrc: exampleClassArtwork,
              href: "#educators",
              label: "Meet the educators",
            },
          ]}
        />
      }
    >
      <DiscoveryCollection
        title="Find your next learning opportunity"
        description="Search and filter the supplied results; sorting never changes the underlying catalog."
        search={{
          query,
          onQueryChange: setQuery,
          searchLabel: "Search learning",
          searchPlaceholder: "Class, topic or educator",
          filters: [
            {
              id: "format",
              label: "Learning format",
              value: format,
              allLabel: "All formats",
              options: [
                { value: "Hybrid", label: "Hybrid" },
                { value: "Online", label: "Online" },
                { value: "In person", label: "In person" },
              ],
            },
          ],
          onFilterChange: (_id, value) => setFormat(value),
          sort: {
            label: "Sort results",
            value: sort,
            options: [
              { value: "featured", label: "Featured first" },
              { value: "title", label: "Title" },
            ],
            onValueChange: setSort,
          },
          resultCount: visible.length,
          resultCountLabel: (count) => `${count} ${count === 1 ? "opportunity" : "opportunities"} found`,
          clearLabel: "Clear filters",
          onClear: clear,
          filtersLabel: "Filters",
          filtersDialogLabel: "Learning filters",
          showResultsLabel: (count) => `Show ${count} results`,
        }}
        empty={
          <EmptyState
            kind="matches"
            title="No learning opportunities match"
            description="Try a different topic or clear the filters."
            actions={<Button onClick={clear}>Clear filters</Button>}
          />
        }
      >
        {visible.map((offering) => (
          <EntityCard
            key={offering.id}
            title={offering.title}
            subtitle={offering.provider}
            coverImageSrc={offering.id === "leadership" ? undefined : exampleClassArtwork}
            href={`#class-${offering.id}`}
            facts={[
              { label: "Delivery", value: offering.format },
              { label: "Participation", value: offering.detail },
            ]}
            actions={<Button variant="outline">View opportunity</Button>}
          />
        ))}
      </DiscoveryCollection>
      <DiscoveryCollection title="Featured educators" arrangement="shelf">
        <PersonCard name="Avery Johnson" roles={["Independent digital skills educator"]} href="#avery" />
        <PersonCard name="Morgan Lee" roles={["Community writing facilitator"]} href="#morgan" />
      </DiscoveryCollection>
    </DiscoveryPage>
  );
}

export const Reference: Story = {
  render: () => <Example />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByRole("searchbox", { name: "Search learning" }), "no match");
    await expect(canvas.getByText("No learning opportunities match")).toBeVisible();
    await expect(canvas.queryByRole("region", { name: "Featured learning" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getAllByRole("button", { name: "Clear filters" })[0]!);
    await expect(canvas.getAllByRole("article")).toHaveLength(5);
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Learning format" }), "Online");
    await expect(canvas.getByText("1 opportunity found")).toBeVisible();
    await expect(canvas.getByText("Learning format: Online")).toBeVisible();
  },
};

export const LoadingAndError: Story = {
  render: () => (
    <DiscoveryPage title="Discover learning">
      <DiscoveryCollection title="Loading opportunities" loading="Loading the supplied catalog…">
        {null}
      </DiscoveryCollection>
      <DiscoveryCollection
        title="Unavailable opportunities"
        error="The catalog could not be loaded."
        onRetry={() => {}}
      >
        {null}
      </DiscoveryCollection>
      <DiscoveryCollection
        title="No available opportunities"
        empty={
          <EmptyState title="No published opportunities" description="Check back when new classes are published." />
        }
      >
        {null}
      </DiscoveryCollection>
    </DiscoveryPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("status", { name: "Loading the supplied catalog…" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Retry" })).toBeVisible();
    await expect(canvas.getByText("No published opportunities")).toBeVisible();
  },
};

export const EditorialArrangements: Story = {
  render: () => (
    <DiscoveryPage title="Explore community learning">
      <EditorialFeature
        label="Featured learning"
        presentation="hero"
        items={offerings.slice(0, 2).map((offering) => ({
          id: offering.id,
          title: offering.title,
          subtitle: offering.detail,
          publisher: offering.provider,
          imageSrc: exampleClassArtwork,
          href: `#${offering.id}`,
        }))}
      />
      <EditorialFeature
        label="Curated feature"
        presentation="feature"
        items={offerings.map((offering) => ({
          id: offering.id,
          title: offering.title,
          subtitle: offering.detail,
          publisher: offering.provider,
          imageSrc: exampleClassArtwork,
          href: `#${offering.id}`,
        }))}
      />
      <EditorialFeature
        label="Editorial banner"
        presentation="banner"
        items={[
          {
            id: "event",
            title: "Community learning week",
            subtitle: "Browse upcoming events and open classes.",
            href: "#events",
            label: "View events",
          },
        ]}
      />
    </DiscoveryPage>
  ),
};

export const PageReadLoading: Story = {
  render: () => (
    <DiscoveryPage
      title="Programs and Classes"
      state={{ kind: "loading", message: "Loading authorized learning opportunities." }}
    >
      {null}
    </DiscoveryPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Loading authorized learning opportunities.")).toBeVisible();
  },
};

export const PageReadEmpty: Story = {
  render: () => (
    <DiscoveryPage
      title="Programs and Classes"
      state={{ kind: "ready", isEmpty: true }}
      empty={
        <EmptyState
          title="No learning opportunities in scope"
          description="Published programs and deployed Classes appear only where the active account has discovery access."
        />
      }
    >
      {null}
    </DiscoveryPage>
  ),
  play: async ({ canvasElement }) => {
    await expect(within(canvasElement).getByText("No learning opportunities in scope")).toBeVisible();
  },
};

export const PageReadPartial: Story = {
  render: () => (
    <DiscoveryPage
      title="Programs and Classes"
      state={{
        kind: "ready",
        retained: {
          kind: "partial",
          detail: "More programs or deployments may exist beyond this bounded discovery read.",
        },
      }}
    >
      <DiscoveryCollection title="Deployed Classes">
        <EntityCard
          title="Digital confidence"
          subtitle="Deployment open"
          href="#digital"
          actions={<Button variant="outline">View Classes</Button>}
        />
      </DiscoveryCollection>
    </DiscoveryPage>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.getByText("More programs or deployments may exist beyond this bounded discovery read."),
    ).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Deployed Classes" })).toBeVisible();
  },
};
