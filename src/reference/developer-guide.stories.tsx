import type { Meta, StoryObj } from "@storybook/react-vite";
import { PageFrame, PageHeader, RecordFacts, Stack, Typography, WorkspacePanel } from "../index";
const meta = { title: "09 Developer resources/Composition guide", parameters: { layout: "fullscreen" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const GettingStarted: Story = {
  render: () => (
    <PageFrame width="reading" aria-labelledby="guide-title">
      <PageHeader
        titleId="guide-title"
        title="Build with Brentwood"
        eyebrow="Developer resources"
        subtitle="Choose a composition, reuse the public components and keep business state in the owning feature."
      />
      <Stack gap="relaxed" className="mt-6">
        <WorkspacePanel title="Package entry points">
          <pre className="min-w-0 overflow-x-auto whitespace-pre-wrap break-all border bg-muted p-4 font-mono text-xs">
            {
              'import "@becomuna/brentwood/styles.css";\nimport { Button, PageFrame, PageHeader } from "@becomuna/brentwood";'
            }
          </pre>
          <Typography as="p" variant="body" className="mt-3">
            Import compiled styles once. Consult the generated catalog for public names and maturity. Do not deep-import
            implementation files.
          </Typography>
        </WorkspacePanel>
        <WorkspacePanel title="Composition profiles">
          <RecordFacts
            columns={1}
            items={[
              { label: "Learning", value: "Comfortable actions, readable content, progress and a clear next step." },
              {
                label: "Operational",
                value: "Compact collections, direct tasks, contextual editing and confirmed outcomes.",
              },
              {
                label: "Intelligence",
                value: "Shared reporting components and evidence contracts; reserved for a separate refinement pass.",
              },
            ]}
          />
        </WorkspacePanel>
        <WorkspacePanel title="Choose a composition">
          <RecordFacts
            columns={1}
            items={[
              { label: "Collection", value: "PageFrame + PageHeader + FilterBar + DirectoryTable" },
              { label: "Record", value: "RecordHeader + RecordFacts + RecordLayout" },
              { label: "Editing", value: "Field + ActionFooter; ContextTray or StudioLayout when needed" },
              {
                label: "Authoring",
                value: "StudioLayout + ordered content navigation + learner preview; draft is not publication",
              },
              {
                label: "Program operations",
                value: "Program scope + FilterBar + DirectoryTable + ContextTray for offerings",
              },
              { label: "Operations", value: "ActionStateIndicator + SaveAction + AsyncOperationStatus" },
              { label: "Reporting", value: "ReportChart + exact values + supplied source and scope" },
            ]}
          />
        </WorkspacePanel>
        <WorkspacePanel title="Acceptance">
          <Stack>
            <Typography as="p" variant="body">
              Verify the actual interaction, keyboard and focus behavior, readable accessible names and responsive
              geometry. Use the existing Storybook and package verification pipeline.
            </Typography>
            <Typography as="p" variant="body">
              Automated screenshots are evidence for visual review, not approval. No application services, partner
              branding, or data model changes belong in this package.
            </Typography>
          </Stack>
        </WorkspacePanel>
      </Stack>
    </PageFrame>
  ),
};
