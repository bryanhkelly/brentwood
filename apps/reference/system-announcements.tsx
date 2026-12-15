import { referenceStorage } from "./reference-storage";
import { useEffect, useState, type ComponentProps } from "react";
import {
  Button,
  Field,
  Inline,
  Input,
  Modal,
  Panel,
  ProductShell,
  Select,
  Stack,
  SystemAnnouncementChannel,
  Textarea,
  Typography,
  Form,
  useFormValidation,
  CheckboxField,
} from "@becomuna/brentwood";

type Channel = NonNullable<ComponentProps<typeof ProductShell>["systemAnnouncements"]>;
type Announcement = Omit<Channel["items"][number], "action"> & {
  audience: string;
  startsAt?: string;
  expiresAt?: string;
  withdrawnAt?: string;
};
type Tone = Announcement["tone"];
type DemoState = {
  items: Announcement[];
  hidden: Record<string, string[]>;
  acknowledged: Record<string, string[]>;
};
const key = "brentwood-reference:system-announcements:v1";
const audiences = [
  ["all", "All users"],
  ["dashboard", "Learners"],
  ["family", "Guardians"],
  ["teaching", "Instructors"],
  ["practice", "Independent educators"],
  ["facilitation", "Room facilitators"],
  ["registrar", "Registrars"],
  ["siteHome", "Site leaders"],
  ["intelligence", "National executives"],
  ["shcuExecutive", "SHCU executive sponsors"],
  ["platform", "Platform administrators"],
];
const tones: Record<Tone, string> = {
  info: "Information (blue)",
  attention: "Attention (yellow)",
  danger: "Critical (red)",
  success: "Success (green)",
  neutral: "Context (gray)",
};

function lifecycle(item: Announcement, clock: number) {
  if (item.withdrawnAt) return "Withdrawn";
  if (item.expiresAt && Date.parse(item.expiresAt) <= clock) return "Expired";
  if (item.startsAt && Date.parse(item.startsAt) > clock) return "Scheduled";
  return "Active";
}

const referenceContext: Announcement = {
  id: "reference-context",
  audience: "all",
  tone: "neutral",
  title: "Reference environment",
  description: "This workspace uses fictional data. Changes stay in this browser.",
  dismissible: true,
};

/** The single environment disclosure for public and sign-in routes without the product shell. */
export function ReferenceEnvironmentNotice() {
  return <SystemAnnouncementChannel items={[referenceContext]} />;
}

function initial(): DemoState {
  return {
    items: [referenceContext],
    hidden: {},
    acknowledged: {},
  };
}
function read(): DemoState {
  try {
    const value = JSON.parse(referenceStorage.local.getItem(key) ?? "null") as DemoState | null;
    if (value && Array.isArray(value.items) && value.hidden && typeof value.hidden === "object") {
      return { ...value, acknowledged: value.acknowledged ?? {} };
    }
  } catch {
    // Browser storage may be unavailable.
  }
  return initial();
}

export function useDemoSystemAnnouncements(persona: string) {
  const [state, setState] = useState(read);
  const [clock, setClock] = useState(Date.now);
  const [storageFailed, setStorageFailed] = useState(false);
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 60000);
    return () => clearInterval(timer);
  }, []);
  function save(next: DemoState) {
    setState(next);
    try {
      referenceStorage.local.setItem(key, JSON.stringify(next));
      setStorageFailed(false);
    } catch {
      setStorageFailed(true);
    }
  }
  function hide(id: string) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item || item.tone === "danger" || !item.dismissible || item.acknowledgmentRequired) return;
    save({ ...state, hidden: { ...state.hidden, [persona]: [...(state.hidden[persona] ?? []), id] } });
  }
  function acknowledge(id: string) {
    const item = state.items.find((entry) => entry.id === id);
    if (!item?.acknowledgmentRequired) return;
    save({
      ...state,
      acknowledged: { ...state.acknowledged, [persona]: [...(state.acknowledged[persona] ?? []), id] },
    });
  }
  const channel: Channel = {
    items: state.items
      .filter(
        (item) =>
          (item.audience === "all" || item.audience === persona) &&
          lifecycle(item, clock) === "Active" &&
          !(state.hidden[persona] ?? []).includes(item.id),
      )
      .map((item) => ({ ...item, acknowledged: (state.acknowledged[persona] ?? []).includes(item.id) })),
    onDismiss: hide,
    onAcknowledge: acknowledge,
  };
  return {
    channel,
    items: state.items,
    storageFailed,
    clock,
    lifecycle: (item: Announcement) => lifecycle(item, clock),
    receiptCount: (item: Announcement, kind: "hidden" | "acknowledged") =>
      Object.values(state[kind]).filter((ids) => ids.includes(item.id)).length,
    publish: (item: Omit<Announcement, "id">) => {
      if (persona !== "platform") return;
      save({ ...state, items: [...state.items, { ...item, id: crypto.randomUUID() }] });
    },
    withdraw: (id: string) => {
      if (persona !== "platform") return;
      save({
        ...state,
        items: state.items.map((item) => (item.id === id ? { ...item, withdrawnAt: new Date().toISOString() } : item)),
      });
    },
    reset: () => save(initial()),
  };
}

export function SystemAnnouncementManager({ model }: { model: ReturnType<typeof useDemoSystemAnnouncements> }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [tone, setTone] = useState<Tone>("info");
  const [audience, setAudience] = useState("all");
  const [dismissible, setDismissible] = useState(true);
  const [acknowledgmentRequired, setAcknowledgmentRequired] = useState(false);
  const [starts, setStarts] = useState("");
  const [expires, setExpires] = useState("");
  const [filter, setFilter] = useState("Current");
  const startTime = starts ? Date.parse(starts) : model.clock;
  const announcementCheck = useFormValidation([
    ...(title.trim() ? [] : [{ id: "announcement-title", label: "Title", message: "Enter a title." }]),
    ...(Number.isFinite(startTime)
      ? []
      : [{ id: "announcement-starts", label: "Starts", message: "Enter a valid start date and time." }]),
    ...(!expires || Date.parse(expires) > Math.max(startTime, model.clock)
      ? []
      : [
          {
            id: "announcement-expires",
            label: "Expires",
            message: "Choose an expiry after the start time and after now.",
          },
        ]),
  ]);
  const publish = () => {
    model.publish({
      title: title.trim(),
      description: description.trim(),
      tone,
      audience,
      acknowledgmentRequired,
      dismissible: tone !== "danger" && !acknowledgmentRequired && dismissible,
      startsAt: starts ? new Date(starts).toISOString() : undefined,
      expiresAt: expires ? new Date(expires).toISOString() : undefined,
    });
    setTitle("");
    setDescription("");
    setStarts("");
    setExpires("");
    setOpen(false);
    announcementCheck.reset();
  };
  const currentItems = model.items.filter((item) => {
    const status = model.lifecycle(item);
    return (
      filter === "All" || (filter === "Current" ? status === "Active" || status === "Scheduled" : status === filter)
    );
  });
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        System announcements
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} title="Manage system announcements">
        <Stack>
          <Panel title="Publish a system announcement">
            <Form
              label="Publish a system announcement"
              validation={announcementCheck}
              onSubmit={publish}
              actions={
                <>
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Close
                  </Button>
                  <Button type="submit">{starts ? "Schedule announcement" : "Publish announcement"}</Button>
                </>
              }
            >
              <Typography as="p" variant="body">
                Broadcasts appear in the application shell, not the personal notification inbox.
              </Typography>
              <Field label="Title" required error={announcementCheck.error("announcement-title")}>
                <Input
                  id="announcement-title"
                  value={title}
                  onChange={(event) => setTitle(event.target.value)}
                  maxLength={120}
                />
              </Field>
              <Field label="Message">
                <Textarea
                  value={description}
                  onChange={(event) => setDescription(event.target.value)}
                  maxLength={500}
                />
              </Field>
              <Field label="Severity">
                <Select value={tone} onChange={(event) => setTone(event.target.value as Tone)}>
                  {Object.entries(tones).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field label="Audience">
                <Select value={audience} onChange={(event) => setAudience(event.target.value)}>
                  {audiences.map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </Select>
              </Field>
              <Field
                label="Starts (optional, browser local time)"
                description="Leave blank to publish immediately."
                error={announcementCheck.error("announcement-starts")}
              >
                <Input
                  id="announcement-starts"
                  type="datetime-local"
                  value={starts}
                  onChange={(event) => setStarts(event.target.value)}
                />
              </Field>
              <Field
                label="Expires (optional, browser local time)"
                error={announcementCheck.error("announcement-expires")}
              >
                <Input
                  id="announcement-expires"
                  type="datetime-local"
                  value={expires}
                  onChange={(event) => setExpires(event.target.value)}
                />
              </Field>
              <CheckboxField
                label="Require acknowledgment"
                checked={acknowledgmentRequired}
                onChange={(event) => setAcknowledgmentRequired(event.target.checked)}
              />
              <CheckboxField
                label="Allow dismissal"
                checked={tone !== "danger" && !acknowledgmentRequired && dismissible}
                disabled={tone === "danger" || acknowledgmentRequired}
                onChange={(event) => setDismissible(event.target.checked)}
              />
              <Panel title="Live announcement preview">
                <SystemAnnouncementChannel
                  label="Announcement preview"
                  items={[
                    {
                      id: "preview",
                      tone,
                      title: title.trim() || "Announcement title",
                      description: description.trim() || "Your announcement message appears here.",
                      acknowledgmentRequired,
                      dismissible: tone !== "danger" && !acknowledgmentRequired && dismissible,
                    },
                  ]}
                  onDismiss={() => undefined}
                  onAcknowledge={() => undefined}
                />
                <Typography as="p" variant="caption" tone="muted">
                  Preview only. Controls are illustrative and do not change any recipient records.
                </Typography>
              </Panel>
            </Form>
          </Panel>
          <Panel title="Announcement history">
            <Stack>
              {model.storageFailed && (
                <Typography as="p">Browser storage unavailable; changes last until reload.</Typography>
              )}
              <Field label="Filter announcements">
                <Select value={filter} onChange={(event) => setFilter(event.target.value)}>
                  {["Current", "All", "Active", "Scheduled", "Expired", "Withdrawn"].map((status) => (
                    <option key={status}>{status}</option>
                  ))}
                </Select>
              </Field>
              {!currentItems.length && <Typography as="p">No announcements match this filter.</Typography>}
              {currentItems.map((item) => (
                <Panel key={item.id} title={item.title}>
                  <Stack gap="compact">
                    <Typography as="p">
                      {model.lifecycle(item)} · {tones[item.tone]} ·{" "}
                      {audiences.find(([value]) => value === item.audience)?.[1]}
                    </Typography>
                    {item.description && <Typography as="p">{item.description}</Typography>}
                    {item.startsAt && <Typography as="p">Starts: {new Date(item.startsAt).toISOString()}</Typography>}
                    {item.expiresAt && (
                      <Typography as="p">Expires: {new Date(item.expiresAt).toISOString()}</Typography>
                    )}
                    <Typography as="p" variant="caption" tone="muted">
                      Acknowledged: {model.receiptCount(item, "acknowledged")} · Dismissed:{" "}
                      {model.receiptCount(item, "hidden")}
                    </Typography>
                    {(model.lifecycle(item) === "Active" || model.lifecycle(item) === "Scheduled") && (
                      <Inline>
                        <Button variant="outline" size="sm" onClick={() => model.withdraw(item.id)}>
                          Withdraw {item.title}
                        </Button>
                      </Inline>
                    )}
                  </Stack>
                </Panel>
              ))}
            </Stack>
          </Panel>
        </Stack>
      </Modal>
    </>
  );
}
