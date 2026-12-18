import { Button } from "../ui/button";
import { Stack } from "../ui/layout";
import { Notice } from "./notice";
import { Panel } from "./workspace-panel";

/**
 * A task that must be attributed to the signed-in person, shown while another account context is selected.
 * The application owns the context switch; the page offers it and reports progress.
 */
export type OwnContextRequirement = {
  /** Why the task needs the person's own context. */
  message: string;
  /** False when the person has no own-context grant to switch to. */
  switchAllowed: boolean;
  switching?: boolean;
  onSwitch: () => void;
};

/** "Restore your own context" panel for pages whose commands are attributed to the signed-in person. Not public. */
export function OwnContextPanel({ requirement }: { requirement: OwnContextRequirement }) {
  return (
    <Panel title="Restore your own context">
      <Stack align="start">
        <Notice tone="info">{requirement.message}</Notice>
        <Button
          type="button"
          loading={requirement.switching}
          disabled={!requirement.switchAllowed || requirement.switching}
          onClick={requirement.onSwitch}
        >
          Switch to my own context
        </Button>
      </Stack>
    </Panel>
  );
}
