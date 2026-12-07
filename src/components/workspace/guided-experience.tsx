import { useEffect, useId, useRef, useState } from "react";
import { Button } from "../ui/button";
import { Switch } from "../ui/choice";
import { Inline, SettingsList, Stack } from "../ui/layout";
import { Modal } from "../ui/modal";
import { ProductIcon } from "../ui/product-icon";
import { Typography } from "../ui/typography";

export type GuideDefinition = {
  id: string;
  version: number;
  title: string;
  steps: readonly { title: string; description: string }[];
};

export type GuideAnnouncement = { id: string; title: string; description: string };

export type GuidedExperienceState = {
  showTours: boolean;
  showAnnouncements: boolean;
  step: number;
  completed: boolean;
  dismissed: boolean;
  announcementRead: boolean;
};

export const initialGuidedExperienceState: GuidedExperienceState = {
  showTours: true,
  showAnnouncements: true,
  step: 0,
  completed: false,
  dismissed: false,
  announcementRead: false,
};

/** Controlled experience; the consumer owns persistence and persona/version isolation. */
export function GuidedExperience({
  guide,
  announcement,
  state,
  onChange,
  suggest = false,
}: {
  guide: GuideDefinition;
  announcement?: GuideAnnouncement;
  state: GuidedExperienceState;
  onChange: (next: GuidedExperienceState) => void;
  /** Only suggest at a safe destination; never open a modal automatically. */
  suggest?: boolean;
}) {
  const [view, setView] = useState<"help" | "tour" | "announcement" | null>(null);
  const titleId = useId();
  const helpRef = useRef<HTMLButtonElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const wasOpen = useRef(false);
  useEffect(() => {
    if (view !== null) {
      wasOpen.current = true;
      titleRef.current?.focus();
    } else if (wasOpen.current) {
      wasOpen.current = false;
      if (document.activeElement === document.body) helpRef.current?.focus();
    }
  }, [view]);
  const toursId = useId();
  const announcementsId = useId();
  const step = Math.min(Math.max(0, state.step), Math.max(0, guide.steps.length - 1));
  const current = guide.steps[step];
  const tourSuggested = suggest && state.showTours && !state.completed && !state.dismissed && !!current;
  const updateSuggested = suggest && state.showAnnouncements && !state.announcementRead && !!announcement;
  const close = () => setView(null);

  function startTour() {
    if (!current) return;
    if (state.completed || state.dismissed) {
      onChange({ ...state, step: 0, completed: false, dismissed: false });
    }
    setView("tour");
  }

  function finishTour() {
    onChange({ ...state, completed: true, dismissed: false, step: 0 });
    close();
  }

  const title = view === "tour" ? guide.title : view === "announcement" ? "What's new" : "Help & learning";

  return (
    <>
      <Inline>
        {tourSuggested ? (
          <Button variant="outline" size="sm" onClick={startTour}>
            {state.step > 0 ? "Resume tour" : "Take a tour"}
          </Button>
        ) : updateSuggested ? (
          <Button variant="outline" size="sm" onClick={() => setView("announcement")}>
            What's new
          </Button>
        ) : null}
        <Button ref={helpRef} variant="ghost" onClick={() => setView("help")}>
          <ProductIcon name="class" />
          Help &amp; learning
        </Button>
      </Inline>
      <Modal open={view !== null} label={title} labelledBy={titleId} onClose={close} dismissOnBackdrop={false}>
        <Stack gap="relaxed" className="p-6">
          <Inline justify="between">
            <h2 ref={titleRef} tabIndex={-1} id={titleId} className="v7-type" data-type="section">
              {title}
            </h2>
            <Button variant="ghost" size="sm" onClick={close}>
              Close
            </Button>
          </Inline>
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
                    {state.completed ? "Completed" : state.dismissed ? "Dismissed" : step > 0 ? "In progress" : "Not started"}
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
                    checked={state.showTours}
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
                    checked={state.showAnnouncements}
                    onChange={(event) => onChange({ ...state, showAnnouncements: event.target.checked })}
                  />
                </Inline>
                <Button
                  variant="outline"
                  onClick={() => onChange({ ...state, showTours: false, showAnnouncements: false })}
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
              </Stack>
              <Inline justify="between">
                <Button variant="outline" disabled={step === 0} onClick={() => onChange({ ...state, step: step - 1 })}>
                  Back
                </Button>
                <Button
                  onClick={() => {
                    if (step + 1 === guide.steps.length) finishTour();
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
      </Modal>
    </>
  );
}
