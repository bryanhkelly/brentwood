import { useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import type { GuidedExperienceProps } from "./guided-experience";
import type { Button } from "../ui/button";
import type { Field } from "../ui/field";
import type { Input } from "../ui/input";
import type { Inline, Stack, Surface } from "../ui/layout";
import type { Link } from "../ui/link";
import type { Popover } from "../ui/popover";
import type { Typography } from "../ui/typography";
import type {
  FeatureAnnouncement,
  GuidancePanel,
  GuidancePreferences,
  HelpLauncher,
  TeachingCallout,
} from "./guidance-patterns";

type GuidanceControls = {
  Button: typeof Button;
  Field: typeof Field;
  Input: typeof Input;
  Inline: typeof Inline;
  Stack: typeof Stack;
  Surface: typeof Surface;
  Link: typeof Link;
  Popover: typeof Popover;
  Typography: typeof Typography;
  FeatureAnnouncement: typeof FeatureAnnouncement;
  GuidancePanel: typeof GuidancePanel;
  GuidancePreferences: typeof GuidancePreferences;
  HelpLauncher: typeof HelpLauncher;
  TeachingCallout: typeof TeachingCallout;
};

/** One controlled experience, with a persistent dock and optional contextual callouts. */
export default function GuidedExperienceContent({
  guide,
  library = [],
  onGuideSelect,
  announcement,
  state,
  onChange,
  suggest = false,
  level = "Standard",
  onLevelChange,
  suggestion,
  settingsHref,
  panelTarget,
  path,
  embedded = false,
  onExit,
  controls,
}: GuidedExperienceProps & { controls: GuidanceControls }) {
  const {
    Button,
    Field,
    Input,
    Inline,
    Stack,
    Surface,
    Link,
    Popover,
    Typography,
    FeatureAnnouncement,
    GuidancePanel,
    GuidancePreferences,
    HelpLauncher,
    TeachingCallout,
  } = controls;
  const [open, setOpen] = useState(embedded);
  const [view, setView] = useState<"library" | "tour" | "preferences">("library");
  const [query, setQuery] = useState("");
  const launcher = useRef<HTMLButtonElement>(null);
  const panelId = useId();
  const step = Math.min(Math.max(0, state.step), Math.max(0, guide.steps.length - 1));
  const current = guide.steps[step];
  const tourSuggested =
    suggest &&
    level !== "Off" &&
    level !== "Minimal" &&
    suggestion !== "announcement" &&
    suggestion !== "none" &&
    state.showTours &&
    !state.completed &&
    !state.dismissed &&
    !!current;
  const updateSuggested =
    suggest &&
    level !== "Off" &&
    suggestion !== "tour" &&
    suggestion !== "none" &&
    state.showAnnouncements &&
    !state.announcementRead &&
    !!announcement;

  function close() {
    if (embedded && onExit) {
      onExit();
      return;
    }
    setOpen(false);
    launcher.current?.focus();
  }

  function startTour() {
    if (!current) return;
    if (state.completed || state.dismissed) {
      onChange({ ...state, step: 0, completed: false, dismissed: false });
    }
    setView("tour");
    setOpen(true);
  }

  function advance() {
    if (!current || current.completed === false) return;
    if (step + 1 === guide.steps.length) {
      onChange({ ...state, completed: true, dismissed: false, step: 0 });
      setView("library");
    } else {
      onChange({ ...state, step: step + 1 });
    }
  }

  const term = query.trim().toLocaleLowerCase();
  const available = [guide, ...library.filter((item) => item.id !== guide.id)];
  const results = available.flatMap((entry) =>
    entry.steps
      .filter((item) => (entry.title + " " + item.title + " " + item.description).toLocaleLowerCase().includes(term))
      .map((item) => ({ ...item, guideTitle: entry.title })),
  );
  const contextual = available.flatMap((entry) => entry.steps.filter((item) => item.href === "#" + path));
  const announcementMatches =
    announcement && (announcement.title + " " + announcement.description).toLocaleLowerCase().includes(term);
  const panel = open ? (
    <GuidancePanel id={panelId} onClose={close}>
      {view !== "library" && (
        <Inline>
          <Button variant="ghost" size="sm" onClick={() => setView("library")}>
            All help
          </Button>
        </Inline>
      )}
      {view === "library" && (
        <Stack gap="relaxed">
          <Field label="Search help" visuallyHiddenLabel>
            <Input
              type="search"
              placeholder="Search help"
              value={query}
              onChange={(event) => setQuery(event.target.value)}
            />
          </Field>
          {term ? (
            <Stack gap="standard">
              <Typography as="h3" variant="subheading">
                Search results
              </Typography>
              {results.length === 0 && !announcementMatches && (
                <Typography as="p" tone="muted">
                  No matching help in this workspace.
                </Typography>
              )}
              {results.map((item, index) => (
                <Stack key={index} gap="compact">
                  <Typography as="h3" variant="subheading">
                    {item.title}
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    {item.guideTitle} · {item.description}
                  </Typography>
                  {item.href && <Link href={item.href}>Open workspace</Link>}
                </Stack>
              ))}
              {announcement && announcementMatches && (
                <FeatureAnnouncement
                  announcement={announcement}
                  read={state.announcementRead}
                  onRead={() => onChange({ ...state, announcementRead: true })}
                />
              )}
            </Stack>
          ) : (
            <>
              {current && (
                <Surface tone="subtle" padding="standard">
                  <Stack gap="standard">
                    <Typography as="p" variant="caption" tone="muted">
                      Guided walkthrough
                    </Typography>
                    <Typography as="h3" variant="subheading">
                      {guide.title}
                    </Typography>
                    <Typography as="p" variant="caption" tone="muted">
                      {state.completed
                        ? "Completed"
                        : state.dismissed
                          ? "Dismissed"
                          : step > 0
                            ? "In progress"
                            : "Not started"}
                      {" · "}
                      {guide.steps.length} steps
                    </Typography>
                    <Inline>
                      <Button onClick={startTour}>
                        {state.completed || state.dismissed ? "Replay tour" : step > 0 ? "Resume tour" : "Start tour"}
                      </Button>
                    </Inline>
                  </Stack>
                </Surface>
              )}
              {contextual.length > 0 && (
                <Stack gap="standard">
                  <Typography as="h3" variant="subheading">
                    On this page
                  </Typography>
                  {contextual.map((item, index) => (
                    <Stack key={index} gap="compact">
                      <Typography as="h3" variant="subheading">
                        {item.title}
                      </Typography>
                      <Typography as="p" variant="caption" tone="muted">
                        {item.description}
                      </Typography>
                    </Stack>
                  ))}
                </Stack>
              )}
              {available.length > 1 && onGuideSelect && (
                <Stack gap="compact">
                  <Typography as="h3" variant="subheading">
                    More walkthroughs
                  </Typography>
                  {available
                    .filter((item) => item.id !== guide.id)
                    .map((item) => (
                      <Inline key={item.id}>
                        <Button variant="ghost" onClick={() => onGuideSelect(item.id)}>
                          {item.title}
                        </Button>
                      </Inline>
                    ))}
                </Stack>
              )}
              {announcement && (
                <Stack gap="standard">
                  <Typography as="h3" variant="subheading">
                    What's new
                  </Typography>
                  <FeatureAnnouncement
                    announcement={announcement}
                    read={state.announcementRead}
                    onRead={() => onChange({ ...state, announcementRead: true })}
                  />
                </Stack>
              )}
            </>
          )}
          <Inline>
            <Button variant="ghost" onClick={() => setView("preferences")}>
              Guidance preferences
            </Button>
          </Inline>
        </Stack>
      )}
      {view === "preferences" && (
        <GuidancePreferences
          state={state}
          level={level}
          onChange={onChange}
          onLevelChange={onLevelChange}
          settingsHref={settingsHref}
        />
      )}
      {view === "tour" && current && (
        <Stack gap="relaxed">
          <Typography as="p" variant="caption" tone="muted">
            {guide.title}
          </Typography>
          <TeachingCallout
            title={current.title}
            description={current.description}
            step={step}
            total={guide.steps.length}
            completed={current.completed}
          >
            {current.href && <Link href={current.href}>Open workspace</Link>}
            {current.anchorId && (
              <Inline>
                <Popover
                  label="Find this feature"
                  anchorId={current.anchorId}
                  highlightAnchor
                  key={(path ?? "") + ":" + step}
                  trigger={(props) => (
                    <Button {...props} variant="outline" size="sm">
                      Show me
                    </Button>
                  )}
                >
                  <TeachingCallout title={current.title} description={current.description}>
                    {current.href && <Link href={current.href}>Open workspace</Link>}
                  </TeachingCallout>
                </Popover>
              </Inline>
            )}
            <Inline justify="between">
              <Button variant="ghost" disabled={step === 0} onClick={() => onChange({ ...state, step: step - 1 })}>
                Back
              </Button>
              <Button disabled={current.completed === false} onClick={advance}>
                {step + 1 === guide.steps.length ? "Finish" : "Next"}
              </Button>
            </Inline>
          </TeachingCallout>
          <Inline>
            <Button variant="ghost" size="sm" onClick={close}>
              Continue later
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                onChange({ ...state, dismissed: true, step: 0 });
                setView("library");
              }}
            >
              Dismiss tour
            </Button>
          </Inline>
        </Stack>
      )}
    </GuidancePanel>
  ) : null;

  return (
    <>
      {!embedded && (
        <HelpLauncher
          open={open}
          onClick={() => (open ? close() : setOpen(true))}
          buttonRef={launcher}
          controls={panelId}
          suggested={tourSuggested || updateSuggested}
        />
      )}
      {panelTarget ? createPortal(panel, panelTarget) : panel}
    </>
  );
}
