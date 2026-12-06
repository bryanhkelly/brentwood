import { useEffect } from "react";
import { Button } from "./button";
import { Modal } from "./modal";
import { Typography } from "./typography";
import { useCoreBrentwood } from "./core-context";

/** Visible dirty-state notice. Registers a leave warning only while mounted. */
export function UnsavedChangesNotice({ message }: { message?: string }) {
  const { strings } = useCoreBrentwood();
  useEffect(() => {
    const warn = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = "";
    };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, []);
  return (
    <p
      role="status"
      className="border border-status-warning-border bg-status-warning-background px-4 py-3 text-sm text-status-warning-foreground"
    >
      {message ?? strings.unsavedChanges}
    </p>
  );
}

/** Caller decides when navigation is attempted. Discard and stay are explicit. */
export function UnsavedChangesDialog({
  open,
  onStay,
  onDiscard,
  title: titleProp,
  description,
}: {
  open: boolean;
  onStay: () => void;
  onDiscard: () => void;
  title?: string;
  description?: string;
}) {
  const { strings } = useCoreBrentwood();
  const title = titleProp ?? strings.discardChangesTitle;
  return (
    <Modal open={open} onClose={onStay} label={title} dismissible>
      <div className="max-w-lg space-y-4 p-6">
        <Typography as="h2" variant="section">
          {title}
        </Typography>
        <p className="text-sm text-muted-foreground">{description ?? strings.discardChangesDescription}</p>
        <div className="flex flex-wrap justify-end gap-2">
          <Button type="button" variant="outline" onClick={onStay}>
            {strings.stayOnPage}
          </Button>
          <Button type="button" variant="destructive" onClick={onDiscard}>
            {strings.discardChanges}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
