import type { ReactNode } from "react";
import { ModalFrame } from "../ui/modal-frame";

/**
 * Full-height modal panel for related work without leaving the page. Drawer inherits
 * the canonical dialog anatomy, focus containment, Escape, nesting and focus return.
 * Use Popover for small anchored content and Modal for short blocking decisions.
 */
export function Drawer({
  title,
  open,
  onClose,
  children,
  keepMounted = false,
  pending = false,
  description,
  footer,
  side = "end",
  size = "standard",
  id,
}: {
  title: string;
  id?: string;
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  keepMounted?: boolean;
  /** Owner controls asynchronous saving and prevents dismissal while it is pending. */
  pending?: boolean;
  /** Short supporting text under the title, linked as the dialog description. */
  description?: string;
  /** Actions pinned to the bottom edge, normally an ActionFooter. */
  footer?: ReactNode;
  /** Inline edge the drawer opens from. "end" is right in left-to-right layouts. */
  side?: "start" | "end";
  size?: "standard" | "wide";
}) {
  return (
    <ModalFrame
      frame="drawer"
      id={id}
      side={side}
      size={size}
      open={open}
      onClose={onClose}
      title={title}
      description={description}
      keepMounted={keepMounted}
      busy={pending}
      dismissible={!pending}
      dismissOnBackdrop={false}
      footer={footer}
    >
      {children}
    </ModalFrame>
  );
}
