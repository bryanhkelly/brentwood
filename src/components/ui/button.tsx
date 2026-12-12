import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { LoaderCircle } from "lucide-react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "../../lib/utils";
import { foundationClassName, foundationStyle } from "../../lib/foundation-style";
import {
  focusRingClasses,
  standardControlHeight,
  compactControlHeight,
  comfortableControlHeight,
} from "./control-styles";

const buttonVariants = cva(
  cn(
    "v7-type inline-flex min-w-0 max-w-full shrink-0 items-center justify-center gap-[var(--space-compact)] whitespace-normal break-words text-center transition-colors disabled:cursor-not-allowed [&_svg]:pointer-events-none [&_svg]:size-[var(--icon-size-standard)] [&_svg]:stroke-2 [&_svg]:shrink-0",
    focusRingClasses,
  ),
  {
    variants: {
      variant: {
        default: "v7-focus-unbordered bg-primary text-primary-foreground hover:bg-primary-hover",
        secondary: "v7-focus-unbordered bg-secondary text-secondary-foreground hover:bg-secondary/75",
        outline:
          "border border-action-outline bg-action-outline-surface text-action-outline hover:border-action-outline-hover hover:bg-action-outline-hover hover:text-action-outline-hover-foreground active:border-action-outline-pressed active:bg-action-outline-pressed active:text-action-outline-hover-foreground",
        "outline-selected": "border border-selection bg-selection-surface text-selection hover:bg-selection-surface",
        ghost: "v7-focus-unbordered text-foreground hover:bg-muted",
        destructive: "v7-focus-unbordered bg-destructive text-destructive-foreground hover:bg-destructive-hover",
        "local-tab": "border-b-2 border-transparent text-muted-foreground hover:text-foreground",
        "local-tab-selected": "border-b-2 border-primary text-primary",
      },
      size: {
        default: cn(standardControlHeight, "px-4 py-[var(--space-compact)]"),
        sm: cn(compactControlHeight, "px-3"),
        lg: cn(comfortableControlHeight, "px-5"),
        icon: "size-[var(--control-height-standard)]",
        "icon-comfortable": "size-[var(--control-height-comfortable)]",
        tab: "min-h-12 px-4 py-3",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

// Inactive variants replace, rather than compete with, the enabled surface classes.
// Keeping these states explicit avoids shipping a general Tailwind conflict resolver.
const inactiveButtonVariants: Record<NonNullable<VariantProps<typeof buttonVariants>["variant"]>, string> = {
  default: "v7-focus-unbordered bg-muted text-muted-foreground hover:bg-muted hover:no-underline",
  secondary: "v7-focus-unbordered bg-muted text-muted-foreground hover:bg-muted hover:no-underline",
  outline:
    "v7-focus-unbordered border border-action-outline-disabled-border bg-background text-muted-foreground hover:border-action-outline-disabled-border hover:bg-background hover:text-muted-foreground active:border-action-outline-disabled-border active:bg-background active:text-muted-foreground",
  "outline-selected":
    "v7-focus-unbordered border border-selection bg-selection-surface text-muted-foreground hover:bg-selection-surface hover:no-underline",
  ghost: "v7-focus-unbordered text-muted-foreground hover:no-underline",
  destructive: "v7-focus-unbordered bg-muted text-muted-foreground hover:bg-muted hover:no-underline",
  "local-tab": "border-b-2 border-transparent text-muted-foreground hover:no-underline",
  "local-tab-selected": "border-b-2 border-primary text-muted-foreground hover:no-underline",
};

/** Icon hit-area geometry is owned by the size contract, including slotted controls. */
function assertIconGeometry(className: string | undefined, style: React.CSSProperties | undefined) {
  const dimension =
    /(?:^|:)(?:!?-?(?:size|(?:min-|max-)?[wh])-.*|\[(?:(?:min-|max-)?(?:width|height|inline-size|block-size)):.+\])!?$/;
  if (className?.split(/\s+/).some((token) => dimension.test(token))) {
    throw new Error("Button: icon geometry is owned by the size contract.");
  }
  const inlineDimension = /^(?:(?:min|max)(?:Width|Height|InlineSize|BlockSize)|width|height|inlineSize|blockSize)$/;
  if (style && Object.keys(style).some((key) => inlineDimension.test(key))) {
    throw new Error("Button: icon geometry is owned by the size contract.");
  }
}

export interface ButtonProps extends React.ComponentProps<"button">, VariantProps<typeof buttonVariants> {
  asChild?: boolean;
  /** Stable semantic identifier for optional guidance; never used as authorization. */
  guidanceId?: string;
  /** Native button pending state. Disables repeat submissions and announces busy. */
  loading?: boolean;
  loadingLabel?: string;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      className,
      style,
      variant,
      size,
      asChild = false,
      type,
      loading = false,
      loadingLabel,
      disabled,
      children,
      guidanceId,
      ...props
    },
    ref,
  ) => {
    const textRole = size === "sm" ? "caption" : "label";
    foundationClassName("Button", className);
    foundationStyle("Button", style);
    const iconOnly = size === "icon" || size === "icon-comfortable";
    if (iconOnly) assertIconGeometry(className, style);
    const nativeChild =
      asChild && React.isValidElement<React.ComponentProps<"button">>(children) && children.type === "button"
        ? children
        : undefined;
    const slottedAriaDisabled =
      asChild &&
      React.isValidElement<React.AriaAttributes>(children) &&
      (children.props["aria-disabled"] === true || children.props["aria-disabled"] === "true");
    const hardInactive = disabled || loading || nativeChild?.props.disabled;
    const inactive =
      hardInactive || slottedAriaDisabled || props["aria-disabled"] === true || props["aria-disabled"] === "true";
    const preventActivation: React.MouseEventHandler<HTMLElement> = (event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    const classes = cn(
      buttonVariants({ variant: inactive ? null : variant, size }),
      className,
      inactive && inactiveButtonVariants[variant ?? "default"],
    );
    const renderContent = (content: React.ReactNode) => (
      <>
        {loading && <LoaderCircle aria-hidden="true" className="animate-spin motion-reduce:animate-none" />}
        {loading && loadingLabel ? loadingLabel : content}
      </>
    );
    // Radix Slot requires one element and doesn't confer native button
    // disabled semantics on an <a>. Give slotted actions the same pending
    // guard as native buttons, without emitting an invalid disabled attribute.
    if (asChild) {
      // Radix Slot gives child props precedence. Apply disabled semantics
      // directly to the child so an existing tabIndex/aria-disabled or
      // capture callback cannot re-enable a pending navigation.
      const child = React.Children.only(children) as React.ReactElement<{
        children?: React.ReactNode;
        className?: string;
        style?: React.CSSProperties;
        "data-type"?: string;
        "data-weight"?: string;
        "data-tone"?: string;
        tabIndex?: number;
        "aria-disabled"?: React.AriaAttributes["aria-disabled"];
        type?: React.ComponentProps<"button">["type"];
        disabled?: boolean;
        href?: string;
        role?: React.AriaRole;
        onAuxClickCapture?: React.MouseEventHandler<HTMLElement>;
        "aria-busy"?: React.AriaAttributes["aria-busy"];
        onClickCapture?: React.MouseEventHandler<HTMLElement>;
      }>;
      foundationClassName("Button", child.props.className);
      foundationStyle("Button", child.props.style);
      if (iconOnly) assertIconGeometry(child.props.className, child.props.style);
      const normalizedChild = React.cloneElement(child, {
        "data-type": textRole,
        "data-weight": "strong",
        "data-tone": undefined,
        ...(nativeChild ? { type: child.props.type ?? type ?? "button", disabled: Boolean(hardInactive) } : {}),
      });
      const guardedChild = inactive
        ? React.cloneElement(normalizedChild, {
            // A native anchor without href cannot navigate through the context menu,
            // middle click or browser shortcuts. Preserve its accessible link role.
            ...(child.type === "a" ? { href: undefined, role: "link" as const } : {}),
            tabIndex: hardInactive ? -1 : (child.props.tabIndex ?? props.tabIndex ?? 0),
            "aria-disabled": true,
            "aria-busy": loading || normalizedChild.props["aria-busy"] || props["aria-busy"] || undefined,
            onClickCapture: preventActivation,
            onAuxClickCapture: preventActivation,
            ...(loading ? { children: renderContent(normalizedChild.props.children) } : {}),
          })
        : normalizedChild;
      return (
        <Slot
          ref={ref}
          data-guidance-id={guidanceId}
          {...props}
          data-type={textRole}
          data-weight="strong"
          data-tone={undefined}
          className={classes}
          style={style}
          aria-busy={loading || props["aria-busy"] || undefined}
          aria-disabled={inactive || props["aria-disabled"] || undefined}
          tabIndex={hardInactive ? -1 : props.tabIndex}
          onClickCapture={(event) => {
            if (inactive) {
              preventActivation(event);
              return;
            }
            props.onClickCapture?.(event as React.MouseEvent<HTMLButtonElement>);
          }}
          onAuxClickCapture={(event) => {
            if (inactive) {
              preventActivation(event);
              return;
            }
            props.onAuxClickCapture?.(event as React.MouseEvent<HTMLButtonElement>);
          }}
        >
          {guardedChild}
        </Slot>
      );
    }
    return (
      <button
        ref={ref}
        data-guidance-id={guidanceId}
        type={type ?? "button"}
        disabled={disabled || loading}
        {...props}
        data-type={textRole}
        data-weight="strong"
        data-tone={undefined}
        aria-busy={loading || props["aria-busy"] || undefined}
        onClickCapture={(event) => {
          if (inactive) {
            preventActivation(event);
            return;
          }
          props.onClickCapture?.(event);
        }}
        onAuxClickCapture={(event) => {
          if (inactive) {
            preventActivation(event);
            return;
          }
          props.onAuxClickCapture?.(event);
        }}
        className={classes}
        style={style}
      >
        {renderContent(children)}
      </button>
    );
  },
);
Button.displayName = "Button";

export { Button };
