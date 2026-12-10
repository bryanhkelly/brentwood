import { useRef, useState, type ReactNode } from "react";
import { ChevronDown, ChevronUp, X } from "lucide-react";
import { Button } from "../ui/button";
import { statusAppearance, standardIconClass, type StatusTone } from "../ui/status-appearance";
import { cn } from "../../lib/utils";

export type SystemAnnouncement = {
  id: string;
  tone: StatusTone;
  title: string;
  description?: string;
  action?: ReactNode;
  dismissible?: boolean;
  acknowledgmentRequired?: boolean;
  acknowledged?: boolean;
};

const priority: Record<StatusTone, number> = { danger: 0, attention: 1, info: 2, success: 3, neutral: 4 };
const toneLabel: Record<StatusTone, string> = {
  danger: "Critical",
  attention: "Attention",
  info: "Information",
  success: "Success",
  neutral: "Context",
};

/** Shell-only, caller-owned broadcasts. No personal inbox, transport, audience inference or automatic rotation. */
export function SystemAnnouncementChannel({
  items,
  onDismiss,
  onAcknowledge,
  label = "System announcements",
}: {
  items: readonly SystemAnnouncement[];
  onDismiss?: (id: string) => void;
  onAcknowledge?: (id: string) => void;
  label?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const region = useRef<HTMLElement>(null);
  const ordered = [...items].sort((a, b) => priority[a.tone] - priority[b.tone]);
  const critical = ordered.filter(
    (item) => item.tone === "danger" || (item.acknowledgmentRequired && !item.acknowledged),
  );
  const ordinary = ordered.filter((item) => !critical.includes(item));
  const collapsed = [...critical, ...ordinary.slice(0, critical.length ? 0 : 1)];
  const visible = expanded ? ordered : collapsed;
  const hiddenCount = ordered.length - visible.length;
  if (!ordered.length) return null;
  return (
    <section
      ref={region}
      tabIndex={-1}
      aria-label={label}
      className="min-w-0 border-b border-border bg-card v7-focus-boundary"
    >
      {visible.map((item) => {
        const appearance = statusAppearance[item.tone];
        const Icon = appearance.icon;
        return (
          <div
            key={item.id}
            className={cn(
              "flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1 border-s-4 border-b px-[var(--page-gutter)] py-1.5 text-sm last:border-b-0",
              appearance.surface,
            )}
          >
            <div className="flex min-w-0 flex-[1_1_12rem] items-start gap-[var(--space-compact)] py-1">
              <Icon aria-hidden="true" className={cn("mt-0.5", standardIconClass, appearance.ink)} />
              <div className="min-w-0 flex-1 [overflow-wrap:anywhere]">
                <span className="sr-only">{toneLabel[item.tone]}: </span>
                <span className="font-semibold">{item.title}</span>
                {item.description && <span className="ms-[var(--space-compact)]">{item.description}</span>}
              </div>
            </div>
            {item.action}
            {item.acknowledgmentRequired && item.acknowledged && (
              <span className="text-xs font-medium">Acknowledged</span>
            )}
            {item.acknowledgmentRequired && !item.acknowledged && onAcknowledge && (
              <Button
                size="sm"
                variant="outline"
                aria-label={"Acknowledge " + item.title}
                onClick={() => {
                  region.current?.focus();
                  onAcknowledge(item.id);
                }}
              >
                Acknowledge
              </Button>
            )}
            {item.tone !== "danger" && item.dismissible && !item.acknowledgmentRequired && onDismiss && (
              <Button
                variant="ghost"
                size="icon"
                aria-label={"Dismiss " + item.title}
                onClick={() => {
                  region.current?.focus();
                  onDismiss(item.id);
                }}
              >
                <X aria-hidden="true" />
              </Button>
            )}
          </div>
        );
      })}
      {ordered.length > collapsed.length && (
        <div className="flex justify-end border-t border-border px-[var(--page-gutter)]">
          <Button variant="ghost" size="sm" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? "Show fewer announcements" : "Show " + hiddenCount + " more announcements"}
            {expanded ? <ChevronUp aria-hidden="true" /> : <ChevronDown aria-hidden="true" />}
          </Button>
        </div>
      )}
    </section>
  );
}
