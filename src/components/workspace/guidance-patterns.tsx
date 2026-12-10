import { useEffect, useId, useRef, type ReactNode, type Ref } from "react";
import { Button } from "../ui/button";
import { Switch } from "../ui/choice";
import { Inline, SettingsList, Stack } from "../ui/layout";
import { Link } from "../ui/link";
import { Label } from "../ui/label";
import { ProductIcon } from "../ui/product-icon";
import { ProgressBar } from "../ui/progress";
import { Tooltip } from "../ui/tooltip";
import { Typography } from "../ui/typography";
import { DashboardPanel } from "./dashboard-layout";
import type { GuideAnnouncement, GuideDefinition, GuidanceLevel, GuidedExperienceState } from "./guided-experience";

/** Static, nonanimated feature discovery marker; put it inside an existing named control. */
export function FeatureBeacon({ label = "New feature" }: { label?: string }) {
  return (
    <span className="inline-flex shrink-0 items-center">
      <span aria-hidden="true" className="size-2 rounded-full bg-primary ring-1 ring-background" />
      <span className="sr-only">{label}</span>
    </span>
  );
}

/** Standard shell help entry. Suggestions never add another header action. */
export function HelpLauncher({
  open,
  onClick,
  buttonRef,
  controls,
  suggested = false,
}: {
  open: boolean;
  onClick: () => void;
  buttonRef?: Ref<HTMLButtonElement>;
  controls?: string;
  suggested?: boolean;
}) {
  return (
    <Tooltip content="Help & learning" describe={false}>
      <Button
        ref={buttonRef}
        variant="ghost"
        size="icon"
        aria-label="Help & learning"
        aria-description={suggested ? "Guidance available" : undefined}
        aria-expanded={open}
        aria-controls={open ? controls : undefined}
        onClick={onClick}
        className="relative"
      >
        <ProductIcon name="help" />
        {suggested && (
          <span className="absolute end-1 top-1">
            <FeatureBeacon label="Guidance available" />
          </span>
        )}
      </Button>
    </Tooltip>
  );
}

/** Docked, nonmodal help region. The shell owns its responsive placement. */
export function GuidancePanel({ id, onClose, children }: { id?: string; onClose: () => void; children: ReactNode }) {
  const title = useId();
  const panel = useRef<HTMLElement>(null);
  useEffect(() => {
    panel.current?.focus();
  }, []);
  useEffect(() => {
    const element = panel.current;
    if (!element) return;
    const escape = (event: KeyboardEvent) => {
      if (
        event.key === "Escape" &&
        !event.defaultPrevented &&
        !(event.target instanceof Element && event.target.closest("[popover]:popover-open"))
      ) {
        event.preventDefault();
        onClose();
      }
    };
    element.addEventListener("keydown", escape);
    return () => element.removeEventListener("keydown", escape);
  }, [onClose]);
  return (
    <aside ref={panel} tabIndex={-1} id={id} aria-labelledby={title} className="min-w-0 bg-card text-foreground">
      <div className="sticky top-0 z-10 flex items-center justify-between gap-3 border-b border-border bg-card px-4 py-[var(--space-compact)]">
        <Typography as="h2" variant="subheading" id={title}>
          Help &amp; learning
        </Typography>
        <Button variant="ghost" size="icon" aria-label="Close help" onClick={onClose}>
          <ProductIcon name="close" />
        </Button>
      </div>
      <Stack gap="relaxed" className="p-4">
        {children}
      </Stack>
    </aside>
  );
}

export function TourProgress({ step, total }: { step: number; total: number }) {
  if (!Number.isInteger(step) || !Number.isInteger(total) || step < 0 || step >= total) return null;
  return (
    <Stack gap="compact" role="status">
      <Typography as="p" tone="muted" variant="caption">
        Step {step + 1} of {total}
      </Typography>
      <div aria-hidden="true" className="flex gap-1">
        {Array.from({ length: total }, (_, index) => (
          <span key={index} className={index <= step ? "h-1 flex-1 bg-primary" : "h-1 flex-1 bg-border"} />
        ))}
      </div>
    </Stack>
  );
}

/** Contextual instruction content for a docked panel or a canonical anchored popover. */
export function TeachingCallout({
  title,
  description,
  step,
  total,
  completed,
  children,
}: {
  title: string;
  description: string;
  step?: number;
  total?: number;
  completed?: boolean;
  children?: ReactNode;
}) {
  return (
    <Stack gap="standard">
      {step !== undefined && total !== undefined && <TourProgress step={step} total={total} />}
      <Stack gap="compact">
        <Typography as="h3" variant="subheading">
          {title}
        </Typography>
        <Typography as="p">{description}</Typography>
        {completed !== undefined && (
          <Typography as="p" variant="caption" tone="muted">
            {completed ? "Task completed" : "Complete this task in the workspace to continue."}
          </Typography>
        )}
      </Stack>
      {children}
    </Stack>
  );
}

export function FeatureAnnouncement({
  announcement,
  read,
  onRead,
}: {
  announcement: GuideAnnouncement;
  read: boolean;
  onRead: () => void;
}) {
  return (
    <Stack gap="compact">
      <Inline>
        {!read && <FeatureBeacon />}
        <Typography as="h3" variant="subheading">
          {announcement.title}
        </Typography>
      </Inline>
      <Typography as="p" tone="muted">
        {announcement.description}
      </Typography>
      {!read && (
        <Inline>
          <Button variant="ghost" size="sm" onClick={onRead}>
            Mark as read
          </Button>
        </Inline>
      )}
    </Stack>
  );
}

/** Preference controls share the controlled guidance state; the host owns persistence. */
export function GuidancePreferences({
  state,
  level = "Standard",
  onChange,
  onLevelChange,
  settingsHref,
}: {
  state: GuidedExperienceState;
  level?: GuidanceLevel;
  onChange: (next: GuidedExperienceState) => void;
  onLevelChange?: (level: GuidanceLevel) => void;
  settingsHref?: string;
}) {
  const tours = useId(),
    announcements = useId();
  return (
    <Stack gap="standard">
      <Typography as="h3" variant="subheading">
        Guidance preferences
      </Typography>
      <SettingsList>
        <Inline justify="between">
          <Label htmlFor={tours}>Suggest training tours</Label>
          <Switch
            id={tours}
            checked={level !== "Off" && state.showTours}
            disabled={level === "Off"}
            onChange={(event) => onChange({ ...state, showTours: event.target.checked })}
          />
        </Inline>
        <Inline justify="between">
          <Label htmlFor={announcements}>Suggest new feature updates</Label>
          <Switch
            id={announcements}
            checked={level !== "Off" && state.showAnnouncements}
            disabled={level === "Off"}
            onChange={(event) => onChange({ ...state, showAnnouncements: event.target.checked })}
          />
        </Inline>
      </SettingsList>
      <Inline>
        <Button
          variant="ghost"
          onClick={() =>
            onLevelChange ? onLevelChange("Off") : onChange({ ...state, showTours: false, showAnnouncements: false })
          }
        >
          Turn off all suggestions
        </Button>
      </Inline>
      {settingsHref && <Link href={settingsHref}>Manage account settings</Link>}
      <Typography as="p" tone="muted" variant="caption">
        Manual help stays available.
      </Typography>
    </Stack>
  );
}

/** Evidence-backed onboarding, with no artificial task completion. */
export function OnboardingChecklist({
  guide,
  onOpen,
  onHide,
}: {
  guide: GuideDefinition;
  onOpen: (href: string) => void;
  onHide?: () => void;
}) {
  const completed = guide.steps.filter((step) => step.completed === true).length;
  if (!guide.steps.length) return null;
  return (
    <DashboardPanel
      title="Getting started"
      action={
        onHide && (
          <Button variant="ghost" size="sm" onClick={onHide}>
            Hide checklist
          </Button>
        )
      }
    >
      <Stack gap="standard">
        <Typography as="p">{guide.title}</Typography>
        <ProgressBar
          label="Completed tasks"
          value={completed}
          max={guide.steps.length}
          valueText={completed + " of " + guide.steps.length}
        />
        <ol className="divide-y divide-border">
          {guide.steps.map((step, index) => (
            <li key={index} className="py-3 first:pt-0 last:pb-0">
              <Inline align="start" wrap={false}>
                <span className="mt-1 shrink-0 text-muted-foreground">
                  <ProductIcon name={step.completed ? "check" : "circle"} />
                </span>
                <Stack gap="compact" className="min-w-0 flex-1">
                  <Typography as="h3" variant="subheading">
                    {step.title}
                  </Typography>
                  <Typography as="p" variant="caption" tone="muted">
                    {step.completed ? "Completed" : step.description}
                  </Typography>
                  {!step.completed && step.href && (
                    <Inline>
                      <Button variant="ghost" size="sm" onClick={() => onOpen(step.href!)}>
                        Open workspace
                      </Button>
                    </Inline>
                  )}
                </Stack>
              </Inline>
            </li>
          ))}
        </ol>
      </Stack>
    </DashboardPanel>
  );
}
