import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ActionFooter,
  Button,
  ProgramAdministrationPage,
  Drawer,
  Field,
  Input,
  ProductIcon,
  ProductShell,
  Select,
  Stack,
  Typography,
  Notice,
} from "../index";

const meta = {
  title: "07 Product pages/Administration/Programs",
  id: "07-reference-experiences-program-administration",
  parameters: { layout: "fullscreen" },
} satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const programs = [
  {
    id: "digital",
    name: "Digital information skills",
    description: "Practical source evaluation and digital literacy.",
    audience: "Youth and adults",
  },
  {
    id: "career",
    name: "Career exploration",
    description: "Explore interests and plan next steps.",
    audience: "Youth",
  },
];
type Offering = {
  id: string;
  program: string;
  name: string;
  site: string;
  delivery: "Independent" | "Facilitated" | "Instructor-led";
  state: "Draft" | "Available" | "Closed";
  capacity: number;
  enrolled: number;
};
const initial: Offering[] = [
  {
    id: "O-101",
    program: "digital",
    name: "December independent learning",
    site: "North community center",
    delivery: "Independent",
    state: "Available",
    capacity: 24,
    enrolled: 18,
  },
  {
    id: "O-102",
    program: "digital",
    name: "January facilitated learning",
    site: "West community center",
    delivery: "Facilitated",
    state: "Draft",
    capacity: 16,
    enrolled: 0,
  },
  {
    id: "O-103",
    program: "career",
    name: "Career exploration workshop",
    site: "North community center",
    delivery: "Instructor-led",
    state: "Available",
    capacity: 12,
    enrolled: 8,
  },
];
function ProgramAdministration() {
  const [offerings, setOfferings] = useState(initial),
    [programId, setProgramId] = useState("digital"),
    [query, setQuery] = useState(""),
    [state, setState] = useState("");
  const [draft, setDraft] = useState<Offering | null>(null),
    [notice, setNotice] = useState("");
  const program = programs.find((p) => p.id === programId)!;
  const rows = offerings.filter(
    (o) =>
      o.program === programId &&
      (!state || o.state === state) &&
      [o.name, o.site, o.delivery].join(" ").toLowerCase().includes(query.toLowerCase()),
  );
  const capacityError =
    draft && (!Number.isSafeInteger(draft.capacity) || draft.capacity < Math.max(1, draft.enrolled))
      ? "Enter a whole number at least as large as current enrollment."
      : "";
  const canSave = !!draft && !!draft.name.trim() && !capacityError;
  function changeProgram(id: string) {
    setProgramId(id);
    setQuery("");
    setState("");
    setNotice("");
  }
  return (
    <ProductShell
      groups={[
        {
          id: "programs",
          label: "Program operations",
          items: [
            {
              id: "portfolio",
              label: "Program portfolio",
              href: "#portfolio",
              current: true,
              icon: <ProductIcon name="program" />,
            },
            { id: "offerings", label: "Offerings", href: "#offerings", icon: <ProductIcon name="class" /> },
          ],
        },
      ]}
      context={
        <div>
          <Typography as="p" variant="body">
            Community learning network
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            Program administrator
          </Typography>
        </div>
      }
    >
      <ProgramAdministrationPage
        programs={programs}
        selectedProgramId={programId}
        onProgramChange={changeProgram}
        program={{
          name: program.name,
          description: program.description,
          facts: [
            { label: "Intended audience", value: program.audience },
            { label: "Program type", value: "Non-credit learning" },
          ],
        }}
        offerings={rows.map((row) => ({
          ...row,
          capacity: row.enrolled + " / " + row.capacity,
          tone: row.state === "Available" ? "info" : "neutral",
          editAllowed: true,
        }))}
        query={query}
        onQueryChange={setQuery}
        filters={
          <Field label="Offering state">
            <Select value={state} onChange={(event) => setState(event.target.value)}>
              <option value="">All states</option>
              <option>Draft</option>
              <option>Available</option>
              <option>Closed</option>
            </Select>
          </Field>
        }
        onClear={() => {
          setQuery("");
          setState("");
        }}
        onAdd={() =>
          setDraft({
            id: "",
            program: programId,
            name: "",
            site: "North community center",
            delivery: "Independent",
            state: "Draft",
            capacity: 16,
            enrolled: 0,
          })
        }
        onEdit={(id) => {
          const offering = offerings.find((row) => row.id === id);
          if (offering) setDraft({ ...offering });
        }}
        notice={
          notice && (
            <Notice tone="success" onDismiss={() => setNotice("")}>
              {notice}
            </Notice>
          )
        }
        overlays={
          <Drawer title={draft?.id ? "Edit offering" : "Add offering"} open={!!draft} onClose={() => setDraft(null)}>
            {draft && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!canSave) return;
                  const item = { ...draft, name: draft.name.trim(), id: draft.id || crypto.randomUUID() };
                  setOfferings((prev) =>
                    draft.id ? prev.map((o) => (o.id === draft.id ? item : o)) : [...prev, item],
                  );
                  setDraft(null);
                  setQuery("");
                  setState("");
                  setNotice("Example offering saved.");
                }}
              >
                <Stack gap="relaxed">
                  <Typography as="p" variant="caption" tone="muted">
                    {program.name} · {draft.id ? draft.state : "Draft"}
                  </Typography>
                  <Field label="Offering name" required>
                    <Input value={draft.name} onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
                  </Field>
                  <Field label="Site">
                    <Select
                      value={draft.site}
                      disabled={draft.enrolled > 0}
                      onChange={(e) => setDraft({ ...draft, site: e.target.value })}
                    >
                      <option>North community center</option>
                      <option>West community center</option>
                    </Select>
                  </Field>
                  <Field label="Delivery mode">
                    <Select
                      value={draft.delivery}
                      disabled={draft.enrolled > 0}
                      onChange={(e) => setDraft({ ...draft, delivery: e.target.value as Offering["delivery"] })}
                    >
                      <option>Independent</option>
                      <option>Facilitated</option>
                      <option>Instructor-led</option>
                    </Select>
                  </Field>
                  <Field
                    label="Capacity"
                    required
                    error={capacityError || undefined}
                    description={draft.enrolled + " current enrollments."}
                    help={{
                      title: "Offering capacity",
                      content: (
                        <p>
                          Total seats available for this offering. Capacity is distinct from its current enrollment
                          count.
                        </p>
                      ),
                    }}
                  >
                    <Input
                      type="number"
                      min={Math.max(1, draft.enrolled)}
                      value={Number.isNaN(draft.capacity) ? "" : draft.capacity}
                      onChange={(e) => setDraft({ ...draft, capacity: e.target.valueAsNumber })}
                    />
                  </Field>
                  <Typography as="p" variant="body" tone="muted">
                    Saving an offering does not publish a website, enable enrollment or assign learners.
                  </Typography>
                </Stack>
                <ActionFooter>
                  <Button type="submit" disabled={!canSave}>
                    Save offering
                  </Button>
                  <Button variant="outline" onClick={() => setDraft(null)}>
                    Cancel
                  </Button>
                </ActionFooter>
              </form>
            )}
          </Drawer>
        }
      />
    </ProductShell>
  );
}
export const Interactive: Story = {
  render: () => <ProgramAdministration />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.getByRole("main")).toHaveAccessibleName("Program administration");
    const edit = canvas.getByRole("button", { name: "Edit December independent learning" });
    await userEvent.click(edit);
    const dialog = within(canvas.getByRole("dialog", { name: "Edit offering" }));
    const help = dialog.getByRole("button", { name: "Help: Offering capacity" });
    await userEvent.click(help);
    const helpDialog = await dialog.findByRole("dialog", { name: "Offering capacity" });
    await expect(helpDialog).toBeVisible();
    await userEvent.keyboard("{Escape}");
    await expect(canvas.getByRole("dialog", { name: "Edit offering" })).toBeVisible();
    await expect(help).toHaveFocus();
    const capacity = dialog.getByRole("spinbutton", { name: /Capacity/ });
    await userEvent.clear(capacity);
    await userEvent.type(capacity, "12");
    await expect(dialog.getByRole("button", { name: "Save offering" })).toBeDisabled();
    await userEvent.clear(capacity);
    await userEvent.type(capacity, "30");
    await userEvent.click(dialog.getByRole("button", { name: "Save offering" }));
    await expect(canvas.getByText("Example offering saved.")).toBeVisible();
    await expect(edit).toHaveFocus();
    await expect(within(canvas.getByRole("table", { name: "Program offerings" })).getByText("18 / 30")).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Program" }), "career");
    await expect(canvas.queryByText("December independent learning")).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Add offering" }));
    const add = within(canvas.getByRole("dialog", { name: "Add offering" }));
    await userEvent.type(add.getByRole("textbox", { name: /Offering name/ }), "January workshop");
    await userEvent.click(add.getByRole("button", { name: "Save offering" }));
    const table = within(canvas.getByRole("table", { name: "Program offerings" }));
    await expect(table.getByText("January workshop", { exact: true })).toBeVisible();
    await expect(table.getByText("Draft", { exact: true })).toBeVisible();
    await userEvent.selectOptions(canvas.getByRole("combobox", { name: "Program" }), "digital");
    await expect(canvas.queryByText("January workshop", { exact: true })).not.toBeInTheDocument();
  },
};
export const VisualReview: Story = { render: () => <ProgramAdministration /> };
