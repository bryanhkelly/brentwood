import { useId, type ChangeEvent, type ReactNode } from "react";
import { Checkbox, Radio } from "../ui/choice";
import { Label } from "../ui/label";
import { Typography } from "../ui/typography";
import { cn } from "../../lib/utils";
import { cardSpacing, cardSurfaceClass } from "./card-foundation";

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
}: SelectionCardProps) {
  const titleId = useId();
  const detailId = useId();
  const handleChange = (event: ChangeEvent<HTMLInputElement>) => onChange(event.currentTarget.checked);
  return (
    <Label
      data-card-size={compact ? "sm" : "md"}
      data-card-orientation="horizontal"
      className={cn(
        cardSurfaceClass(disabled ? "disabled" : checked ? "selected" : "interactive"),
        !disabled && "cursor-pointer",
        cardSpacing[compact ? "sm" : "md"],
        compact ? "flex min-h-11 items-start" : "flex min-h-20 items-start",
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
        {media && <span className="mb-[var(--space-compact)] block">{media}</span>}
        <Typography id={titleId} weight="strong" className="block">
          {title}
        </Typography>
        {detail && (
          <Typography id={detailId} variant="caption" tone="muted" className="mt-1 block">
            {detail}
          </Typography>
        )}
      </span>
    </Label>
  );
}
