import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { ProductIcon, type ProductIconName } from "../ui/product-icon";
import { Typography } from "../ui/typography";

/** A command about the inspected record, such as Message, Email, Call or Favorite. */
export type InspectorAction = {
  id: string;
  label: string;
  icon?: ProductIconName;
  /** A link command, such as a `mailto:` or `tel:` address or the message composer. */
  href?: string;
  onClick?: () => void;
  /** A toggle command, such as Favorite; marks the command as pressed. */
  pressed?: boolean;
};

/** The commands row of an inspector. Not a public export. */
export function InspectorActions({ label, actions }: { label: string; actions: readonly InspectorAction[] }) {
  return (
    <Inline gap="compact" aria-label={label} role="group">
      {actions.map((action) => {
        const content = (
          <>
            {action.icon && <ProductIcon name={action.icon} size="compact" />}
            {action.label}
          </>
        );
        return action.href ? (
          <Button key={action.id} variant="outline" size="sm" asChild>
            <a href={action.href}>{content}</a>
          </Button>
        ) : (
          <Button
            key={action.id}
            variant={action.pressed ? "outline-selected" : "outline"}
            size="sm"
            aria-pressed={action.pressed}
            onClick={action.onClick}
          >
            {content}
          </Button>
        );
      })}
    </Inline>
  );
}

/** One titled section of an inspector. Not a public export. */
export function InspectorSection({
  title,
  level,
  action,
  children,
}: {
  title: string;
  level: "h3" | "h4";
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <Stack gap="compact">
        <Inline justify="between" align="center" gap="compact">
          <Typography as={level} variant="caption" weight="strong">
            {title}
          </Typography>
          {action}
        </Inline>
        {children}
      </Stack>
    </section>
  );
}

/** The edit command of an inspector's tags section. Not a public export. */
export function InspectorEditTags({ label, onClick }: { label: string; onClick: () => void }) {
  return (
    <Button variant="ghost" size="sm" onClick={onClick}>
      <ProductIcon name="edit" size="compact" />
      {label}
    </Button>
  );
}
