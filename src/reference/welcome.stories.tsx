import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import packageMetadata from "../../package.json";
import { PageFrame, PageHeader, RecordFacts, Stack, Typography } from "../index";

declare const __BRENTWOOD_STORYBOOK_REVISION__: string;
const revision =
  typeof __BRENTWOOD_STORYBOOK_REVISION__ === "string"
    ? __BRENTWOOD_STORYBOOK_REVISION__
    : "Not recorded in this preview";

const sections = [
  ["01 Foundations", "Color, typography, spacing, icons and visual language."],
  ["02 Primitives", "Accessible buttons, fields, selection controls, menus, tooltips and feedback."],
  ["03 Components", "Reusable navigation, data displays and workflow controls."],
  ["04 Composites", "Combined interface elements for more complex tasks."],
  ["05 Interaction patterns", "Saving, confirmation, validation, recovery and other coordinated interactions."],
  ["06 Page archetypes", "Canonical collection, record, dashboard, schedule and editor layouts."],
  ["07 Product pages", "Role-specific Becomuna workflows, commerce, enrollment and institutional intelligence."],
  ["08 Quality lab", "Responsive and accessibility review examples."],
  ["09 Developer resources", "Implementation guidance and consumption conventions."],
] as const;

function WelcomePage() {
  return (
    <PageFrame width="reading" aria-labelledby="brentwood-welcome-title">
      <PageHeader
        titleId="brentwood-welcome-title"
        eyebrow="Start here"
        title="Brentwood Design System V1"
        subtitle="The design foundation for Becomuna. Explore the canonical components, interaction patterns and reference experiences in one place."
      />
      <Stack gap="section" className="mt-6">
        <section aria-labelledby="brentwood-version-heading">
          <Typography as="h2" id="brentwood-version-heading" variant="section">
            Version and build
          </Typography>
          <RecordFacts
            className="mt-4"
            items={[
              { label: "Package", value: packageMetadata.name },
              { label: "Package version", value: packageMetadata.version },
              {
                label: "Source revision",
                value: (
                  <code className="break-all" data-visual-volatile="">
                    {revision}
                  </code>
                ),
              },
              {
                label: "Release status",
                value: packageMetadata.version.includes("-") ? "Prerelease candidate" : "Release version",
              },
            ]}
          />
          <Typography as="p" variant="caption" tone="muted" className="mt-4">
            This build identifies the source used to compile this Storybook. It is not by itself evidence of owner
            approval, a verified package pin or a stable release.
          </Typography>
        </section>
        <section aria-labelledby="brentwood-start-heading">
          <Typography as="h2" id="brentwood-start-heading" variant="section">
            Find the right starting point
          </Typography>
          <dl className="mt-4 divide-y divide-border border-y border-border">
            {sections.map(([name, description]) => (
              <div key={name} className="grid min-w-0 gap-1 py-3 sm:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] sm:gap-4">
                <dt className="text-sm font-semibold text-foreground">{name}</dt>
                <dd className="text-sm leading-6 text-muted-foreground">{description}</dd>
              </div>
            ))}
          </dl>
        </section>
        <section aria-labelledby="brentwood-reuse-heading">
          <Typography as="h2" id="brentwood-reuse-heading" variant="section">
            Start with reuse
          </Typography>
          <Typography as="p" variant="body" className="mt-3">
            Choose a canonical layout and existing components before introducing new patterns. Review the interaction
            contract, relevant reference experience, responsive states and accessibility behavior. Use the public
            package exports and shared stylesheet rather than copying component source.
          </Typography>
        </section>
        <section aria-labelledby="brentwood-evidence-heading">
          <Typography as="h2" id="brentwood-evidence-heading" variant="section">
            What Storybook proves
          </Typography>
          <Typography as="p" variant="body" className="mt-3">
            Stories demonstrate presentation and controlled interactions with fictional data. They do not certify live
            authentication, permissions, persistence, payment settlement, enrollment or reporting calculations.
            Application integration uses the separately verified package and canonical API.
          </Typography>
        </section>
        <section aria-labelledby="brentwood-resources-heading">
          <Typography as="h2" id="brentwood-resources-heading" variant="section">
            Developer resources
          </Typography>
          <ul className="mt-3 space-y-2 text-sm">
            <li>
              <a className="text-primary underline" href="https://github.com/bryanhkelly/brentwood">
                Brentwood repository
              </a>
            </li>
            <li>
              <a
                className="text-primary underline"
                href="https://github.com/bryanhkelly/brentwood/blob/main/docs/APPLICATION-INTEGRATION.md"
              >
                Application integration contract
              </a>
            </li>
            <li>
              <a
                className="text-primary underline"
                href="https://github.com/bryanhkelly/brentwood/blob/main/docs/INTERACTION-CONTRACTS.md"
              >
                Component and interaction contracts
              </a>
            </li>
          </ul>
        </section>
      </Stack>
    </PageFrame>
  );
}

const meta = {
  title: "00 Start here/Welcome",
  tags: ["!autodocs"],
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Welcome: Story = {
  render: () => <WelcomePage />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { name: "Brentwood Design System V1", level: 1 })).toBeVisible();
    await expect(canvas.getByText(packageMetadata.version, { exact: true })).toBeVisible();
    await expect(canvas.getByText(packageMetadata.name, { exact: true })).toBeVisible();
    await expect(canvas.getByRole("heading", { name: "Find the right starting point", level: 2 })).toBeVisible();
  },
};
