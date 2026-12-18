import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { PageFrame, PageHeader } from "./page-frame";

export type InternalMessagesPageProps = {
  frameId?: string;
  /** Present when the conversations are narrowed to one class; links back to every conversation. */
  allConversationsHref?: string;
  /**
   * The application's internal messages panel. It is shared with the class workspace and Classroom
   * Connect, and owns its own conversation reads and commands.
   */
  messages: ReactNode;
};

/** Internal conversations, optionally narrowed to one class. */
export function InternalMessagesPage({ frameId, allConversationsHref, messages }: InternalMessagesPageProps) {
  return (
    <PageFrame id={frameId} width="wide">
      <PageHeader
        title="Messages and discussions"
        subtitle={
          allConversationsHref
            ? "Authorized correspondence and collaboration for this Class."
            : "Your authorized internal conversations."
        }
        actions={
          allConversationsHref ? (
            <Button asChild variant="secondary">
              <a href={allConversationsHref}>All conversations</a>
            </Button>
          ) : undefined
        }
      />
      {messages}
    </PageFrame>
  );
}
