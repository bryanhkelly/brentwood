import { useId, type ReactNode } from "react";
import { Check } from "lucide-react";
import { Button } from "../ui/button";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import { useBrentwood } from "../ui/provider";

export interface GuidedSetupStep {
  id: string;
  title: string;
  description?: string;
  status: "complete" | "current" | "upcoming";
}

/** Shared V6.1 internal-step presentation. A passive progress list does not
 * imply steps are saved or let callers bypass their validation. */
export function GuidedSetupProgress({
  steps,
  onStepChange,
  navigationDisabled = false,
  label: labelProp,
}: {
  steps: readonly GuidedSetupStep[];
  onStepChange?: (id: string) => void;
  navigationDisabled?: boolean;
  label?: string;
}) {
  const { strings } = useBrentwood();
  const label = labelProp ?? strings.setup.progress;
  return (
    <ol
      aria-label={label}
      className={cn(
        "grid gap-[var(--space-compact)] border-b border-border bg-muted/25 p-[var(--space-standard)]",
        steps.length === 2
          ? "grid-cols-1 sm:grid-cols-2"
          : steps.length === 3
            ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
            : steps.length === 4
              ? "grid-cols-1 sm:grid-cols-2 xl:grid-cols-4"
              : steps.length === 6 || steps.length === 7
                ? "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3"
                : "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5",
      )}
    >
      {steps.map((step, index) => {
        const item = (
          <>
            <span
              aria-hidden="true"
              className={cn(
                "flex size-7 shrink-0 items-center justify-center border border-border text-xs font-semibold",
                step.status === "complete" && "border-success/50 bg-success/10",
                step.status === "current" && "border-primary bg-primary text-primary-foreground",
                step.status === "upcoming" && "bg-card text-muted-foreground",
              )}
            >
              {step.status === "complete" ? <Check className="size-4" /> : index + 1}
            </span>
            <span className="min-w-0">
              <span className="block break-words text-sm font-medium">{step.title}</span>
              {step.description && (
                <span className="mt-0.5 hidden text-xs leading-5 text-muted-foreground sm:block">
                  {step.description}
                </span>
              )}
              <span className="sr-only">
                {step.status === "complete"
                  ? strings.setup.stepComplete
                  : step.status === "current"
                    ? strings.setup.stepCurrent
                    : strings.setup.stepNotStarted}
              </span>
            </span>
          </>
        );
        const itemClass = cn(
          "flex h-full min-h-11 min-w-0 items-start gap-[var(--space-compact)] border p-[var(--space-standard)] text-start",
          step.status === "current" ? "border-primary/40 bg-accent" : "border-transparent",
        );
        return (
          <li key={step.id} className="min-w-0">
            {onStepChange ? (
              <Button
                type="button"
                variant={step.status === "current" ? "secondary" : "ghost"}
                className="h-full min-h-11 w-full min-w-0 shrink items-start justify-start gap-2 whitespace-normal text-start"
                aria-current={step.status === "current" ? "step" : undefined}
                disabled={navigationDisabled}
                onClick={() => onStepChange(step.id)}
              >
                {item}
              </Button>
            ) : (
              <div className={itemClass} aria-current={step.status === "current" ? "step" : undefined}>
                {item}
              </div>
            )}
          </li>
        );
      })}
    </ol>
  );
}

export function GuidedSetupShell({
  title,
  description,
  steps,
  aside,
  children,
  onStepChange,
  navigationDisabled = false,
  progressLabel,
  showHeader = true,
}: {
  title: string;
  description?: string;
  /** Hide redundant inner heading when an owning page already displays the title. */
  showHeader?: boolean;
  steps: readonly GuidedSetupStep[];
  aside?: ReactNode;
  /** Optional local step navigation; does not imply saved or complete. */
  onStepChange?: (id: string) => void;
  /** Lock internal navigation while an owning workflow commits or reconciles a save. */
  navigationDisabled?: boolean;
  progressLabel?: string;
  children: ReactNode;
}) {
  const { strings } = useBrentwood();
  const titleId = useId();
  return (
    <section
      aria-labelledby={showHeader ? titleId : undefined}
      aria-label={showHeader ? undefined : title}
      className="border border-border bg-card shadow-sm"
    >
      {showHeader && (
        <header className="border-b border-border p-[var(--space-standard)] sm:p-[var(--space-relaxed)]">
          <Typography as="h2" id={titleId} variant="section">
            {title}
          </Typography>
          {description && (
            <Typography as="p" tone="muted" className="mt-1 max-w-2xl">
              {description}
            </Typography>
          )}
        </header>
      )}
      <GuidedSetupProgress
        steps={steps}
        onStepChange={onStepChange}
        navigationDisabled={navigationDisabled}
        label={progressLabel}
      />
      <div
        className={cn(
          "grid gap-[var(--space-relaxed)] p-[var(--space-standard)] sm:p-[var(--space-relaxed)]",
          aside && "lg:grid-cols-[minmax(0,1fr)_18rem]",
        )}
      >
        <div className="min-w-0">{children}</div>
        {aside && (
          <aside
            aria-label={strings.setup.guidance}
            className="min-w-0 lg:border-s lg:border-border lg:ps-[var(--space-relaxed)]"
          >
            {aside}
          </aside>
        )}
      </div>
    </section>
  );
}
