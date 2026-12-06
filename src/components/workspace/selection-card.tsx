import { useId, type ChangeEvent, type ReactNode } from "react";
import { Checkbox, Radio } from "../ui/choice";
import { Label } from "../ui/label";
import { cn } from "../../lib/utils";

export type SelectionCardProps = {
  kind: "checkbox" | "radio";
  value?: string;
  name?: string;
  title: ReactNode;
  detail?: ReactNode;
  icon?: ReactNode;
  /** Full-width preview for visual choices; the title still labels the control. */
  media?: ReactNode;
  checked: boolean;
  disabled?: boolean;
  onChange: (checked: boolean) => void;
  compact?: boolean;
  className?: string;
};

/**
 * V6.1 selectable option, reused by Site Information and Programs & Audiences.
 * The owning form retains selection limits, validation and persistence.
 */
export function SelectionCard({
  kind,
  value,
  name,
  title,
  detail,
  icon,
  media,
  checked,
  disabled = false,
  onChange,
  compact = false,
  className,
}: SelectionCardProps) {
  const titleId = useId();
  const detailId = useId();
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.checked);
  return (
    <Label
      className={cn(
        "min-w-0 cursor-pointer border bg-card text-sm focus-within:ring-2 focus-within:ring-ring",
        "focus-within:ring-offset-1",
        compact ? "flex min-h-11 items-start gap-3 p-3" : "flex min-h-20 items-start gap-3 p-4",
        disabled
          ? "cursor-not-allowed border-border bg-muted text-muted-foreground"
          : checked
            ? "border-primary bg-accent"
            : "border-border hover:border-primary/60",
        className,
      )}
    >
      {kind === "checkbox" ? (
        <Checkbox
          value={value}
          name={name}
          checked={checked}
          disabled={disabled}
          aria-labelledby={titleId}
          aria-describedby={detail ? detailId : undefined}
          onChange={handleChange}
          className="mt-0.5"
        />
      ) : (
        <Radio
          value={value}
          name={name}
          checked={checked}
          disabled={disabled}
          aria-labelledby={titleId}
          aria-describedby={detail ? detailId : undefined}
          onChange={handleChange}
          className="mt-0.5"
        />
      )}
      {icon && (
        <span aria-hidden="true" className={cn("shrink-0", disabled ? "text-muted-foreground" : "text-primary")}>
          {icon}
        </span>
      )}
      <span className={cn("min-w-0", media && "flex-1")}>
        {media && <span className="mb-2 block">{media}</span>}
        <span id={titleId} className="block font-semibold">
          {title}
        </span>
        {detail && (
          <span id={detailId} className="mt-1 block text-xs leading-5 text-muted-foreground">
            {detail}
          </span>
        )}
      </span>
    </Label>
  );
}
