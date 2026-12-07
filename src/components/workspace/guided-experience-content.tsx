import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../ui/button";
import { Switch } from "../ui/choice";
import { Inline, SettingsList, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Popover } from "../ui/popover";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";

import type { GuidedExperienceProps } from "./guided-experience";

/** Controlled experience; the consumer owns persistence and persona/version isolation. */
export default function GuidedExperienceContent({
  guide,
  announcement,
  state,
  onChange,
  suggest = false,
  level = "Standard",
  onLevelChange,
  suggestion,
  settingsHref,
}: GuidedExperienceProps) {
  const [view, setView] = useState<"help" | "tour" | "announcement" | null>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (view === "tour" || view === "announcement") contentRef.current?.focus();
  }, [view]);
  const toursId = useId();
  const announcementsId = useId();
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

  function startTour() {
    if (!current) return;
    if (state.completed || state.dismissed) {
      onChange({ ...state, step: 0, completed: false, dismissed: false });
    }
    setView("tour");
  }

  function finishTour(close: () => void) {
    onChange({ ...state, completed: true, dismissed: false, step: 0 });
    close();
  }

  const title = view === "tour" ? guide.title : view === "announcement" ? "What's new" : "Help & learning";

  return (
    <Inline>
      {tourSuggested ? (
        <Button variant="ghost" size="sm" onClick={startTour}>
          {state.step > 0 ? "Resume tour" : "Take a tour"}
        </Button>
      ) : updateSuggested ? (
        <Button variant="ghost" size="sm" onClick={() => setView("announcement")}>
          What's new
        </Button>
      ) : null}
      <Popover
        label={title}
        anchorId={view === "tour" ? current?.anchorId : undefined}
        open={view !== null}
        onOpenChange={(open) => setView((previous) => (open ? (previous ?? "help") : null))}
        trigger={(props) => (
          <Button {...props} variant="ghost" size="sm">
            <ProductIcon name="class" />
            Help &amp; learning
          </Button>
        )}
      >
        {(close) => (
          <Stack gap="standard" ref={contentRef} tabIndex={-1}>
            {view === "help" && (
              <Stack gap="relaxed">
                <Typography as="p" tone="muted">
                  Explore your workspace at your own pace. Turning off suggestions does not remove help.
                </Typography>
                {current && (
                  <Stack gap="compact">
                    <Typography as="h3" variant="subheading">
                      {guide.title}
                    </Typography>
                    <Typography as="p" tone="muted" variant="caption">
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
                      <Button variant="outline" onClick={startTour}>
                        {state.completed || state.dismissed ? "Replay tour" : step > 0 ? "Resume tour" : "Start tour"}
                      </Button>
                    </Inline>
                  </Stack>
                )}
                {announcement && (
                  <Stack gap="compact">
                    <Typography as="h3" variant="subheading">
                      What's new
                    </Typography>
                    <Typography as="p">{announcement.title}</Typography>
                    <Inline>
                      <Button variant="outline" onClick={() => setView("announcement")}>
                        Read update
                      </Button>
                    </Inline>
                  </Stack>
                )}
                <Typography as="h3" variant="subheading">
                  Guidance preferences
                </Typography>
                {settingsHref && (
                  <Link href={settingsHref} onClick={close}>
                    Manage guidance level in account settings
                  </Link>
                )}
                <SettingsList>
                  <Inline justify="between">
                    <Stack gap="compact">
                      <label htmlFor={toursId}>Suggest training tours</label>
                      <Typography as="p" variant="caption" tone="muted">
                        Show optional walkthroughs in your workspace.
                      </Typography>
                    </Stack>
                    <Switch
                      id={toursId}
                      checked={level !== "Off" && state.showTours}
                      disabled={level === "Off"}
                      onChange={(event) => onChange({ ...state, showTours: event.target.checked })}
                    />
                  </Inline>
                  <Inline justify="between">
                    <Stack gap="compact">
                      <label htmlFor={announcementsId}>Suggest new feature updates</label>
                      <Typography as="p" variant="caption" tone="muted">
                        Show optional announcements about product improvements.
                      </Typography>
                    </Stack>
                    <Switch
                      id={announcementsId}
                      checked={level !== "Off" && state.showAnnouncements}
                      disabled={level === "Off"}
                      onChange={(event) => onChange({ ...state, showAnnouncements: event.target.checked })}
                    />
                  </Inline>
                  <Button
                    variant="outline"
                    onClick={() => {
                      if (onLevelChange) onLevelChange("Off");
                      else onChange({ ...state, showTours: false, showAnnouncements: false });
                    }}
                  >
                    Turn off all suggestions
                  </Button>
                </SettingsList>
              </Stack>
            )}
            {view === "tour" && current && (
              <Stack gap="relaxed">
                <Stack gap="compact" role="status">
                  <Typography as="p" variant="caption" tone="muted">
                    Step {step + 1} of {guide.steps.length}
                  </Typography>
                  <Typography as="h3" variant="subheading">
                    {current.title}
                  </Typography>
                  <Typography as="p">{current.description}</Typography>
                  {current.completed !== undefined && (
                    <Typography as="p" variant="caption" tone="muted">
                      {current.completed ? "Task completed" : "Complete this task in the workspace to continue."}
                    </Typography>
                  )}
                </Stack>
                {current.href && (
                  <Link href={current.href} onClick={close}>
                    Open workspace
                  </Link>
                )}
                <Inline justify="between">
                  <Button
                    variant="outline"
                    disabled={step === 0}
                    onClick={() => onChange({ ...state, step: step - 1 })}
                  >
                    Back
                  </Button>
                  <Button
                    disabled={current.completed === false}
                    onClick={() => {
                      if (step + 1 === guide.steps.length) finishTour(close);
                      else onChange({ ...state, step: step + 1 });
                    }}
                  >
                    {step + 1 === guide.steps.length ? "Finish" : "Next"}
                  </Button>
                </Inline>
                <Inline>
                  <Button variant="ghost" onClick={close}>
                    Continue later
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => {
                      onChange({ ...state, dismissed: true, step: 0 });
                      close();
                    }}
                  >
                    Dismiss tour
                  </Button>
                </Inline>
              </Stack>
            )}
            {view === "announcement" && announcement && (
              <Stack gap="relaxed">
                <Typography as="h3" variant="subheading">
                  {announcement.title}
                </Typography>
                <Typography as="p">{announcement.description}</Typography>
                <Inline>
                  <Button
                    onClick={() => {
                      onChange({ ...state, announcementRead: true });
                      close();
                    }}
                  >
                    Mark as read
                  </Button>
                  <Button variant="ghost" onClick={close}>
                    Read later
                  </Button>
                </Inline>
              </Stack>
            )}
          </Stack>
        )}
      </Popover>
    </Inline>
  );
}
