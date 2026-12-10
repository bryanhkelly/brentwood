import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, waitFor, within } from "storybook/test";
import {
  BrentwoodProvider,
  Button,
  Field,
  Link,
  NumberField,
  ProgressBar,
  Timestamp,
  SegmentedControl,
  Spinner,
  Stack,
  Toolbar,
  Typography,
} from "../../index";

const meta = { title: "03 Components/Core controls", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Links: Story = {
  render: () => (
    <Stack>
      <p className="text-sm leading-6">
        Read the <Link href="#policy">attendance policy</Link> before submitting.
      </p>
      <Link variant="standalone" href="#record">
        Jordan Ellis enrollment record
      </Link>
      <p className="text-sm">
        Guidance:{" "}
        <Link href="https://example.com/guide" external>
          State reporting guide
        </Link>
      </p>
      <Link asChild external rel="help">
        <a href="https://example.com/reference" target="_self" rel="opener external">
          External reference
        </a>
      </Link>
      <Link href="https://example.com/catalog" external aria-label="Program catalog">
        Catalog
      </Link>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const external = canvas.getByRole("link", { name: "State reporting guide (opens in a new tab)" });
    await expect(external).toHaveAttribute("target", "_blank");
    await expect(external).toHaveAttribute("rel", "noopener noreferrer");
    const slotted = canvas.getByRole("link", { name: "External reference (opens in a new tab)" });
    await expect(slotted).toHaveAttribute("target", "_blank");
    await expect(slotted).toHaveAttribute("rel", "help external noopener noreferrer");
    await expect(slotted).toHaveAttribute("href", "https://example.com/reference");
    await expect(canvas.getByRole("link", { name: "Program catalog (opens in a new tab)" })).toBeVisible();
    // Inline links are underlined so color is not the only cue.
    await expect(
      getComputedStyle(canvas.getByRole("link", { name: "attendance policy" })).textDecorationLine,
    ).toContain("underline");
  },
};

export const Progress: Story = {
  render: () => (
    <Stack className="max-w-md">
      <ProgressBar label="Course completion" value={12} max={30} valueText="12 of 30 lessons" />
      <ProgressBar label="Roster import" value={64} />
      <ProgressBar label="Preparing export" />
      <ProgressBar
        label="Synced records"
        value={140}
        max={100}
        description="The source reported more records than expected."
      />
      <Typography as="p" variant="body">
        <Spinner label="Refreshing attendance" /> Refreshing attendance
      </Typography>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const completion = canvas.getByRole("progressbar", { name: "Course completion" });
    await expect(completion).toHaveAttribute("value", "12");
    await expect(canvas.getByText("12 of 30 lessons")).toBeVisible();
    await expect(canvas.getByText("64%")).toBeVisible();
    // Unknown amount of work: no value, so assistive technology reports it as indeterminate.
    await expect(canvas.getByRole("progressbar", { name: "Preparing export" })).not.toHaveAttribute("value");
    // An out-of-range value is reported as unavailable, not drawn as complete.
    await expect(canvas.queryByRole("progressbar", { name: "Synced records" })).not.toBeInTheDocument();
    await expect(canvas.getByText("Unavailable")).toBeVisible();
    await expect(canvas.getByRole("status")).toHaveTextContent("Refreshing attendance");
  },
};

function Quantity() {
  const [seats, setSeats] = useState("24");
  const [hours, setHours] = useState("1.5");
  return (
    <Stack className="max-w-xs">
      <Field label="Seats">
        <NumberField value={seats} onValueChange={setSeats} min={0} max={30} />
      </Field>
      <Field label="Contact hours">
        <NumberField value={hours} onValueChange={setHours} min={0} step={0.5} />
      </Field>
    </Stack>
  );
}
export const NumberEntry: Story = {
  render: () => <Quantity />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const seats = canvas.getByRole("spinbutton", { name: "Seats" });
    await expect(seats).toHaveAttribute("aria-valuenow", "24");
    await userEvent.click(canvas.getByRole("button", { name: "Increase Seats" }));
    await expect(seats).toHaveValue("25");
    seats.focus();
    await userEvent.keyboard("{PageUp}");
    await expect(seats).toHaveValue("30");
    await expect(canvas.getByRole("button", { name: "Increase Seats" })).toBeDisabled();
    await userEvent.keyboard("{Home}");
    await expect(seats).toHaveValue("0");
    // Typing is never rewritten mid-entry.
    await userEvent.clear(seats);
    await userEvent.type(seats, "1");
    await expect(seats).toHaveValue("1");
    const hours = canvas.getByRole("spinbutton", { name: "Contact hours" });
    hours.focus();
    await userEvent.keyboard("{ArrowUp}{ArrowUp}{ArrowDown}");
    await expect(hours).toHaveValue("2");
    // Step buttons are not extra Tab stops.
    await expect(canvas.getByRole("button", { name: "Decrease Contact hours" })).toHaveAttribute("tabindex", "-1");
  },
};

function Localized() {
  const [amount, setAmount] = useState("2,5");
  return (
    <BrentwoodProvider
      locale="de-DE"
      timeZone="Europe/Berlin"
      strings={{
        increase: (label) => label + " erhöhen",
        decrease: (label) => label + " verringern",
        common: { unavailable: "Nicht verfügbar" },
      }}
    >
      <Stack className="max-w-xs">
        <Field label="Stunden">
          <NumberField value={amount} onValueChange={setAmount} step={0.5} />
        </Field>
        <ProgressBar label="Fortschritt" value={42} />
        <ProgressBar label="Rückstand" value={Number.NaN} />
        <p className="text-sm">
          Erfasst: <Timestamp value="2026-11-20T15:30:00Z" />
        </p>
      </Stack>
    </BrentwoodProvider>
  );
}
export const LocalizedWithProvider: Story = {
  render: () => <Localized />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const hours = canvas.getByRole("spinbutton", { name: "Stunden" });
    // de-DE uses a decimal comma for parsing and formatting.
    await expect(hours).toHaveAttribute("aria-valuenow", "2.5");
    await userEvent.click(canvas.getByRole("button", { name: "Stunden erhöhen" }));
    await expect(hours).toHaveValue("3");
    await expect(canvas.getByText(/42\s%/)).toBeVisible();
    // Pattern namespaces override one key at a time; the rest stay English defaults.
    await expect(canvas.getByText("Nicht verfügbar")).toBeVisible();
    // Timestamps use the provider's time zone (UTC+1 in November).
    await expect(canvas.getByText(/16:30/)).toBeVisible();
  },
};

function CalendarView() {
  const [view, setView] = useState("week");
  return (
    <Stack>
      <SegmentedControl
        label="Calendar view"
        options={[
          { value: "day", label: "Day" },
          { value: "week", label: "Week" },
          { value: "month", label: "Month" },
          { value: "term", label: "Term", disabled: true },
        ]}
        value={view}
        onValueChange={setView}
      />
      <p role="status">Showing: {view}</p>
    </Stack>
  );
}
export const SegmentedVisualReview: Story = { render: () => <CalendarView /> };
export const Segmented: Story = {
  render: () => <CalendarView />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const group = canvas.getByRole("group", { name: "Calendar view" });
    const week = within(group).getByRole("radio", { name: "Week" });
    await expect(week).toBeChecked();
    const surface = within(group).getByText("Week");
    const probe = document.createElement("span");
    probe.style.minHeight = "var(--control-height-comfortable)";
    group.append(probe);
    try {
      await expect(getComputedStyle(surface).minHeight).toBe(getComputedStyle(probe).minHeight);
      await expect(surface.getBoundingClientRect().height).toBeGreaterThanOrEqual(
        parseFloat(getComputedStyle(probe).minHeight),
      );
    } finally {
      probe.remove();
    }
    await userEvent.click(within(group).getByText("Month"));
    await expect(canvas.getByText("Showing: month")).toBeVisible();
    // Native radios: arrow keys move the selection within one Tab stop.
    await userEvent.keyboard("{ArrowUp}");
    await expect(canvas.getByText("Showing: week")).toBeVisible();
    await expect(within(group).getByRole("radio", { name: "Term" })).toBeDisabled();
  },
};

function EditorToolbar() {
  const [last, setLast] = useState("None");
  const [italicDisabled, setItalicDisabled] = useState(false);
  return (
    <Stack>
      <Button variant="ghost" onClick={() => setItalicDisabled((value) => !value)}>
        Before toolbar
      </Button>
      <Toolbar label="Text formatting">
        {["Bold", "Italic", "Link", "Clear"].map((name) => (
          <Button
            key={name}
            variant="outline"
            size="sm"
            disabled={name === "Link" || (name === "Italic" && italicDisabled)}
            onClick={() => setLast(name)}
          >
            {name}
          </Button>
        ))}
        <Button asChild loading>
          <a href="#pending">Pending preview</a>
        </Button>
      </Toolbar>
      <Button variant="ghost">After toolbar</Button>
      <p role="status">Last command: {last}</p>
    </Stack>
  );
}
export const ToolbarKeyboard: Story = {
  render: () => <EditorToolbar />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const forward = getComputedStyle(canvasElement).direction === "rtl" ? "{ArrowLeft}" : "{ArrowRight}";
    canvas.getByRole("button", { name: "Before toolbar" }).focus();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard(forward);
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    // Disabled controls are skipped.
    await userEvent.keyboard(forward);
    await expect(canvas.getByRole("button", { name: "Clear" })).toHaveFocus();
    const pending = canvas.getByRole("link", { name: "Pending preview" });
    await expect(pending).toHaveAttribute("aria-disabled", "true");
    await expect(pending).toHaveAttribute("tabindex", "-1");
    await userEvent.keyboard(forward);
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard("{Home}{Enter}");
    await expect(canvas.getByText("Last command: Bold")).toBeVisible();
    // One Tab stop: Tab leaves the toolbar, Shift+Tab returns to the last focused control.
    await userEvent.keyboard(forward);
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "After toolbar" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    const italic = canvas.getByRole("button", { name: "Italic" });
    await expect(italic).toHaveFocus();
    // A command can become unavailable while the toolbar retains its mounted controls.
    await userEvent.click(canvas.getByRole("button", { name: "Before toolbar" }));
    await waitFor(() => expect(italic).toHaveAttribute("tabindex", "-1"));
    await expect(italic).toBeDisabled();
    await userEvent.tab();
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
    await userEvent.keyboard(forward);
    await expect(canvas.getByRole("button", { name: "Clear" })).toHaveFocus();
    await expect(pending).toHaveAttribute("tabindex", "-1");
  },
};

export const ToolbarRightToLeft: Story = {
  render: () => (
    <div dir="rtl">
      <EditorToolbar />
    </div>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    canvas.getByRole("button", { name: "Bold" }).focus();
    // In right-to-left layouts ArrowLeft moves forward in reading order.
    await userEvent.keyboard("{ArrowLeft}");
    await expect(canvas.getByRole("button", { name: "Italic" })).toHaveFocus();
    await userEvent.keyboard("{ArrowRight}");
    await expect(canvas.getByRole("button", { name: "Bold" })).toHaveFocus();
  },
};
