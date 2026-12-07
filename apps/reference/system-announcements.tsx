import { useEffect, useState, type ComponentProps } from "react";
import {
  Button,
  Checkbox,
  Field,
  Inline,
  Input,
  Modal,
  Panel,
  ProductShell,
  Select,
  Stack,
  Textarea,
  Typography,
} from "@becomuna/brentwood";

type Channel = NonNullable<ComponentProps<typeof ProductShell>["systemAnnouncements"]>;
type Announcement = Omit<Channel["items"][number], "action"> & { audience: string; expiresAt?: string };
type Tone = Announcement["tone"];
type DemoState = {
  items: Announcement[];
  hidden: Record<string, string[]>;
  acknowledged: Record<string, string[]>;
};
const key = "brentwood-reference:system-announcements:v1";
const audiences = [
  ["all", "All demo users"],
  ["dashboard", "Learners"],
  ["family", "Guardians"],
  ["teaching", "Instructors"],
  ["practice", "Independent educators"],
  ["facilitation", "Room facilitators"],
  ["registrar", "Registrars"],
  ["siteHome", "Site leaders"],
  ["intelligence", "National executives"],
  ["platform", "Platform administrators"],
];
const tones: Record<Tone, string> = {
  info: "Information (blue)",
  attention: "Attention (yellow)",
  danger: "Critical (red)",
  success: "Success (green)",
  neutral: "Context (gray)",
};

function initial(): DemoState {
  return {
    items: [
      {
        id: "reference-context",
        audience: "all",
        tone: "neutral",
        title: "Reference environment",
        description: "This workspace uses fictional data. Changes stay in this browser.",
        dismissible: true,
      },
    ],
    hidden: {},
    acknowledged: {},
  };
}
function read(): DemoState {
  try {
    const value = JSON.parse(localStorage.getItem(key) ?? "null") as DemoState | null;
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
      localStorage.setItem(key, JSON.stringify(next));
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
          (!item.expiresAt || Date.parse(item.expiresAt) > clock) &&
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
    publish: (item: Omit<Announcement, "id">) => {
      if (persona !== "platform") return;
      save({ ...state, items: [...state.items, { ...item, id: crypto.randomUUID() }] });
    },
    withdraw: (id: string) => {
      if (persona !== "platform") return;
      save({ ...state, items: state.items.filter((item) => item.id !== id) });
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
  const [expires, setExpires] = useState("");
  const valid = !!title.trim() && (!expires || new Date(expires).getTime() > Date.now());
  return (
    <>
      <Button variant="outline" size="sm" onClick={() => setOpen(true)}>
        System announcements
      </Button>
      <Modal open={open} onClose={() => setOpen(false)} label="Manage system announcements">
        <Stack>
          <Panel title="Publish a system announcement">
            <Stack>
              <Typography as="p" variant="body">
                Demo only. Broadcasts appear in the application shell, not the personal notification inbox.
              </Typography>
              <Field label="Title">
                <Input value={title} onChange={(event) => setTitle(event.target.value)} maxLength={120} />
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
              <Field label="Expires (optional, browser local time)">
                <Input type="datetime-local" value={expires} onChange={(event) => setExpires(event.target.value)} />
              </Field>
              <Field label="Require acknowledgment">
                <Checkbox
                  checked={acknowledgmentRequired}
                  onChange={(event) => setAcknowledgmentRequired(event.target.checked)}
                />
              </Field>
              <Field label="Allow dismissal">
                <Checkbox
                  checked={tone !== "danger" && !acknowledgmentRequired && dismissible}
                  disabled={tone === "danger" || acknowledgmentRequired}
                  onChange={(event) => setDismissible(event.target.checked)}
                />
              </Field>
              <Inline>
                <Button
                  disabled={!valid}
                  onClick={() => {
                    model.publish({
                      title: title.trim(),
                      description: description.trim(),
                      tone,
                      audience,
                      acknowledgmentRequired,
                      dismissible: tone !== "danger" && !acknowledgmentRequired && dismissible,
                      expiresAt: expires ? new Date(expires).toISOString() : undefined,
                    });
                    setTitle("");
                    setDescription("");
                    setExpires("");
                    setOpen(false);
                  }}
                >
                  Publish announcement
                </Button>
                <Button variant="outline" onClick={() => setOpen(false)}>
                  Close
                </Button>
              </Inline>
            </Stack>
          </Panel>
          <Panel title="Published announcements">
            <Stack>
              {model.storageFailed && (
                <Typography as="p">Browser storage unavailable; changes last until reload.</Typography>
              )}
              {!model.items.length && <Typography as="p">No announcements published.</Typography>}
              {model.items.map((item) => (
                <Inline key={item.id}>
                  <Typography as="p">
                    {item.title} · {tones[item.tone]} · {audiences.find(([value]) => value === item.audience)?.[1]}
                  </Typography>
                  <Button variant="outline" size="sm" onClick={() => model.withdraw(item.id)}>
                    Withdraw {item.title}
                  </Button>
                </Inline>
              ))}
            </Stack>
          </Panel>
        </Stack>
      </Modal>
    </>
  );
}
