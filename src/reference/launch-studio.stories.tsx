import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  LaunchWorkspacePage,
  OutreachWorkspace,
  type LaunchReadinessItem,
  type LaunchTaskRow,
  type OutreachDraft,
  type OutreachRecord,
  type PageCommandState,
} from "../index";
import { useExampleOperationForm } from "./fixtures/operation-form-example";
import { LaunchExample } from "./fixtures/launch-example";
import {
  composeOutreach,
  initialOutreachDraft,
  normalizeOutreachDraft,
  saveOutreach,
  validOutreachDraft,
} from "./fixtures/outreach-state";
import { deferredContentLoaded } from "../testing/deferred-content";

const meta = {
  title: "07 Product pages/Administration/Launch Studio",
  id: "07-reference-experiences-launch-studio",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const Interactive: Story = {
  render: () => <LaunchExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const navigation = within(canvas.getByRole("tablist", { name: "Launch stages" }));
    await userEvent.click(navigation.getByRole("tab", { name: "Open" }));
    await expect(canvas.getByRole("button", { name: "Publish site" })).toBeDisabled();
    await expect(canvas.getByRole("button", { name: "Enable enrollment" })).toBeDisabled();
    await userEvent.click(navigation.getByRole("tab", { name: "Establish" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save site profile" }));
    await userEvent.click(navigation.getByRole("tab", { name: "Introduce" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record outreach preparation" }));
    await userEvent.click(navigation.getByRole("tab", { name: "Prepare" }));
    await canvas.findByRole("button", { name: "Save facility plan" });
    await userEvent.click(canvas.getByRole("button", { name: "Request content preparation" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Queued");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example processing" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Processing");
    await userEvent.click(canvas.getByRole("button", { name: "Observe example result" }));
    await expect(canvas.getByRole("status")).toHaveTextContent("Completed with follow-up");
    await expect(canvas.getByRole("button", { name: "Record example review" })).toBeDisabled();
    await userEvent.click(canvas.getByRole("button", { name: "Refresh status" }));
    await userEvent.click(canvas.getByRole("button", { name: "Record example review" }));
    await userEvent.click(navigation.getByRole("tab", { name: "Open" }));
    await userEvent.click(canvas.getByRole("button", { name: "Publish site" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Publish site" })).getByRole("button", { name: "Confirm publication" }),
    );
    await expect(canvas.getByText("Enrollment not enabled")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Enable enrollment" }));
    await userEvent.click(
      within(canvas.getByRole("dialog", { name: "Enable enrollment" })).getByRole("button", {
        name: "Confirm enrollment activation",
      }),
    );
    await expect(canvas.getByText("Enrollment enabled")).toBeVisible();
  },
};
export const Overview: Story = { render: () => <LaunchExample /> };
export const Establish: Story = {
  render: () => <LaunchExample initialStage="Establish" />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.selectOptions(await canvas.findByLabelText(/Site type/), "community_nonprofit");
    await userEvent.type(canvas.getByLabelText(/Hosting organization/), "Community Network");
    await userEvent.selectOptions(canvas.getByLabelText(/Delivery preference/), "physical");
    await userEvent.click(canvas.getByRole("button", { name: "Save site information" }));
    await expect(canvas.getByText("Site information saved", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("checkbox", { name: /^Adult Learning$/ }));
    await userEvent.click(canvas.getByRole("button", { name: "Save program intent" }));
    await expect(canvas.getByText("Program intent saved", { exact: true })).toBeVisible();
  },
};
export const Prepare: Story = { render: () => <LaunchExample initialStage="Prepare" /> };

function OperationalPreparationExample() {
  const [checked, setChecked] = useState(false);
  const readiness: LaunchReadinessItem[] = [
    {
      id: "facilities",
      title: "Facilities & Resources",
      evidence: "Room A · 24 seats",
      status: checked ? "reviewed" : "pending",
      onReview: () => setChecked(true),
    },
    {
      id: "safety",
      title: "Safety & Readiness",
      evidence: "Safeguarding review required in the owning workspace.",
      status: "blocked",
    },
  ];
  return <LaunchExample initialStage="Prepare" readiness={readiness} />;
}

export const OperationalPreparation: Story = {
  render: () => <OperationalPreparationExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Review Facilities & Resources" }));
    await expect(canvas.getByRole("button", { name: "Review Facilities & Resources" })).toBeDisabled();
    await expect(canvas.getByText("Blocked", { exact: true })).toBeVisible();
    const navigation = within(canvas.getByRole("tablist", { name: "Launch stages" }));
    await userEvent.click(navigation.getByRole("tab", { name: "Open" }));
    await expect(canvas.getByRole("heading", { name: "Opening checklist" })).toBeVisible();
    await expect(canvas.getByRole("button", { name: "Enable enrollment" })).toBeDisabled();
  },
};

function OutreachStory() {
  const [draft, setDraft] = useState<OutreachDraft>(initialOutreachDraft);
  const [records, setRecords] = useState<OutreachRecord[]>([]);
  const [id, setId] = useState<number>();
  const selected = records.find((item) => item.id === id);
  return (
    <LaunchExample
      initialStage="Introduce"
      stageContent={{
        Introduce: (
          <OutreachWorkspace
            draft={draft}
            onDraftChange={setDraft}
            records={records}
            selected={selected}
            onSelect={setId}
            brand="Unbranded example preview"
            onCompose={() => setDraft(composeOutreach(draft, "Example center", "adult learning"))}
            canSave={validOutreachDraft(normalizeOutreachDraft(draft))}
            onSave={() => {
              const next = saveOutreach(records, draft, "Unbranded example preview");
              setRecords(next);
              setId(next.at(-1)?.id);
            }}
            onReview={(id) => setRecords(records.map((item) => (item.id === id ? { ...item, reviewed: true } : item)))}
            onArchive={(id) => setRecords(records.map((item) => (item.id === id ? { ...item, archived: true } : item)))}
            onDuplicate={(id) => {
              const item = records.find((record) => record.id === id);
              if (item) setDraft({ ...item.content, title: item.content.title + " copy" });
            }}
          />
        ),
      }}
    />
  );
}

export const OutreachMaterials: Story = {
  render: () => <OutreachStory />,
  play: async ({ canvasElement }) => {
    await deferredContentLoaded(canvasElement);
    const canvas = within(canvasElement);
    await userEvent.type(canvas.getByLabelText(/Outreach plan name/), "Workshop invitation");
    await userEvent.type(canvas.getByLabelText(/People to reach/), "Adult learners");
    for (let step = 0; step < 5; step++) {
      await userEvent.click(canvas.getByRole("button", { name: /^Next$/ }));
    }
    await userEvent.click(canvas.getByRole("button", { name: "Generate example message" }));
    await userEvent.click(canvas.getByRole("button", { name: "Save outreach materials" }));
    await userEvent.click(canvas.getByRole("button", { name: "Review outreach materials" }));
    await expect(canvas.getByText("Materials reviewed", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Duplicate into draft" }));
    await expect(canvas.getByLabelText(/Outreach plan name/)).toHaveValue("Workshop invitation copy");
    await userEvent.click(canvas.getByRole("button", { name: "Archive plan" }));
    await expect(canvas.getByText("Archived", { exact: true })).toBeVisible();
  },
};

function LaunchEntryExample() {
  const createForm = useExampleOperationForm({}, { accepted: "Launch created." });
  const openForm = useExampleOperationForm({ launchId: "" }, { required: ["launchId"], accepted: "Launch opened." });
  return (
    <LaunchWorkspacePage
      frameId="site-launch"
      entry={{
        siteSettingsHref: "#site-settings",
        site: { kind: "ready" },
        details: { name: "Community Learning Center", timezone: "Central time", status: "Active" },
        createForm,
        openForm: {
          ...openForm,
          choices: { launchId: [{ value: "opening", label: "January opening", description: "Preparing" }] },
        },
      }}
    />
  );
}

/** A site's launch entry: establish a launch or open an existing one by name. */
export const SiteLaunchEntry: Story = {
  render: () => <LaunchEntryExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Site launch" })).toBeVisible();
    await expect(canvasElement.querySelector("#site-launch")).not.toBeNull();
    await expect(canvas.getByText("Community Learning Center · Central time · Active")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Create launch" }));
    await expect(canvas.getByText("Launch created.")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: /Launch/ }), "opening");
    await userEvent.click(canvas.getByRole("button", { name: "Open launch" }));
    await expect(canvas.getByText("Launch opened.")).toBeVisible();
  },
};

const launchTasks: LaunchTaskRow[] = [
  { id: "task-website", title: "Publish the site website", state: "open", completed: false },
  { id: "task-staff", title: "Confirm the lead instructor", state: "completed", completed: true },
];

function LaunchOverviewExample({ initialCompletion }: { initialCompletion?: PageCommandState }) {
  const [tasks, setTasks] = useState(launchTasks);
  const [completion, setCompletion] = useState<PageCommandState>(initialCompletion ?? { kind: "idle" });
  const taskForm = useExampleOperationForm({ title: "" }, { required: ["title"], accepted: "Launch task created." });
  const dependencyForm = useExampleOperationForm(
    { taskId: "", prerequisiteId: "" },
    { required: ["taskId", "prerequisiteId"], accepted: "Prerequisite added." },
  );
  return (
    <LaunchWorkspacePage
      overview={{
        links: {
          siteLaunchHref: "#site-launch",
          websiteHref: "#website",
          templatesHref: "#website-templates",
          catalogHref: "#catalog",
        },
        overview: { kind: "ready" },
        stages: {
          overview: { state: "preparing" },
          establish: { ready: true, qualified: true },
          introduce: { ready: true, published: false },
          prepare: { ready: false },
          open: { ready: false, enrollmentAvailable: false },
        },
        blockers: ["Publish an approved website revision."],
        readiness: { kind: "ready" },
        readinessSummary: {
          completed: tasks.filter((task) => task.completed).length,
          total: tasks.length,
          blocked: 0,
        },
        tasks: { kind: "ready", isEmpty: tasks.length === 0 },
        taskItems: tasks,
        taskPaging: { onNextPage: () => {} },
        onCompleteTask: (id) => {
          setTasks((current) =>
            current.map((task) => (task.id === id ? { ...task, state: "completed", completed: true } : task)),
          );
          setCompletion({ kind: "accepted", detail: "Launch task marked complete." });
        },
        completion,
        dependencyForm,
        history: { kind: "ready" },
        historyItems: [
          {
            id: "event-1",
            action: "completed",
            occurred: "Dec 14, 2026 · 10:12 AM",
            task: "Confirm the lead instructor",
            person: "Morgan Ellis",
          },
        ],
        historyPaging: {},
        taskForm,
      }}
    />
  );
}

/** One persisted launch: stages, blockers, readiness, tasks and their history. */
export const LaunchOverview: Story = {
  render: () => <LaunchOverviewExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("heading", { level: 1, name: "Launch overview" })).toBeVisible();
    await expect(canvas.getByText("1 of 2 tasks complete; 0 blocked.")).toBeVisible();
    await userEvent.click(canvas.getAllByRole("button", { name: "Mark complete" })[0]!);
    const dialog = within(canvasElement.ownerDocument.body).getByRole("dialog", { name: "Mark launch task complete?" });
    await userEvent.click(within(dialog).getByRole("button", { name: "Mark complete" }));
    await expect(canvas.getByText("Launch task marked complete.")).toBeVisible();
    await expect(canvas.getByText("2 of 2 tasks complete; 0 blocked.")).toBeVisible();
    await userEvent.type(canvas.getByLabelText(/^Task title/), "Order signage");
    await userEvent.click(canvas.getByRole("button", { name: "Create task" }));
    await expect(canvas.getByText("Launch task created.")).toBeVisible();
  },
};

export const LaunchOverviewCompletionFailed: Story = {
  render: () => (
    <LaunchOverviewExample
      initialCompletion={{ kind: "failed", detail: "Task was not completed. A prerequisite is open." }}
    />
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByText("Task was not completed. A prerequisite is open.")).toBeVisible();
  },
};
