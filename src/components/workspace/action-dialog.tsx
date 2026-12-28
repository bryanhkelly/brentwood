import { useId, useRef, type FormEvent, type ReactNode } from "react";
import { Button } from "../ui/button";
import { Modal } from "../ui/modal";
import { ActionFooter } from "./action-footer";
import { useScopedBrentwood } from "../ui/core-context";
import { commonStrings } from "../ui/pattern-strings";

const scopedStrings = { common: commonStrings };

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
  const { strings } = useScopedBrentwood(scopedStrings);
  const cancel = useRef<HTMLButtonElement>(null);
  const formId = useId();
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
      title={title}
      description={description}
      busy={pending}
      initialFocus={cancel}
      dismissOnBackdrop={false}
      dismissible={!pending}
      onClose={onClose}
      footer={
        <ActionFooter layout="dialog">
          <Button ref={cancel} type="button" variant="outline" disabled={pending} onClick={onClose}>
            {strings.common.cancel}
          </Button>
          <Button
            form={formId}
            type="submit"
            variant={destructive ? "destructive" : "default"}
            loading={pending}
            loadingLabel={pendingLabel}
            disabled={pending || confirmDisabled}
          >
            {confirmLabel}
          </Button>
        </ActionFooter>
      }
    >
      <form id={formId} onSubmit={confirm}>
        {children && (
          <fieldset disabled={pending} className="min-w-0 space-y-3">
            {children}
          </fieldset>
        )}
      </form>
    </Modal>
  );
}
