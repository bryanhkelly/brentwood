import { useId, useRef, type FormEvent, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { ActionFooter } from "./action-footer";
import { Typography } from "../ui/typography";
import { useBrentwood } from "../ui/provider";

export function ActionDialog({
  open,
  title,
  description,
  confirmLabel,
  pending = false,
  confirmDisabled = false,
  destructive = false,
  pendingLabel = "Saving...",
  onConfirm,
  onClose,
  children,
}: {
  open: boolean;
  title: string;
  description: ReactNode;
  confirmLabel: string;
  pending?: boolean;
  confirmDisabled?: boolean;
  destructive?: boolean;
  pendingLabel?: string;
  /** Set pending immediately for async work; a synchronous callback may keep the dialog open. */
  onConfirm: () => void;
  onClose: () => void;
  children?: ReactNode;
}) {
  const { strings } = useBrentwood();
  const cancel = useRef<HTMLButtonElement>(null);
  const titleId = useId();
  const descriptionId = useId();
  // Guard reentrant submission within the current event turn. The owner controls pending for async commands.
  const submitted = useRef(false);
  function confirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!open || pending || confirmDisabled || submitted.current) return;
    submitted.current = true;
    try {
      onConfirm();
    } finally {
      queueMicrotask(() => {
        submitted.current = false;
      });
    }
  }
  return (
    <Modal
      open={open}
      label={title}
      labelledBy={titleId}
      describedBy={descriptionId}
      busy={pending}
      className="max-w-lg p-6"
      initialFocus={cancel}
      dismissOnBackdrop={false}
      dismissible={!pending}
      onClose={onClose}
    >
      <form onSubmit={confirm}>
        <Typography as="h2" id={titleId} variant="section">
          {title}
        </Typography>
        <div id={descriptionId} className="mt-3 text-sm text-muted-foreground">
          {description}
        </div>
        {children && (
          <fieldset disabled={pending} className="mt-4 min-w-0 space-y-3">
            {children}
          </fieldset>
        )}
        <ActionFooter layout="dialog">
          <Button ref={cancel} type="button" variant="outline" disabled={pending} onClick={onClose}>
            {strings.common.cancel}
          </Button>
          <Button
            type="submit"
            variant={destructive ? "destructive" : "default"}
            loading={pending}
            loadingLabel={pendingLabel}
            disabled={pending || confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </ActionFooter>
      </form>
    </Modal>
  );
}
