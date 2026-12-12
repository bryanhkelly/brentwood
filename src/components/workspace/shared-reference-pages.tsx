import { useId } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";

export type NotFoundPageProps = {
  title?: string;
  message: string;
  onReturn: () => void;
};

export function NotFoundPage({ title = "Experience unavailable", message, onReturn }: NotFoundPageProps) {
  const titleId = useId();
  return (
    <PageFrame aria-labelledby={titleId}>
      <PageHeader titleId={titleId} title={title} />
      <Notice tone="attention">{message}</Notice>
      <Button onClick={onReturn}>Return to workspace home</Button>
    </PageFrame>
  );
}

export type PersonalActivityPageProps = {
  offering: string;
  items: readonly { id: string; title: string; complete: boolean }[];
  completionConfirmed: boolean;
  onReturn: () => void;
};

export function PersonalActivityPage({ offering, items, completionConfirmed, onReturn }: PersonalActivityPageProps) {
  return (
    <PageFrame width="wide">
      <PageHeader title="My activity" subtitle={offering} />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          <RecordFacts
            label="Recorded activity evidence"
            items={items.map((item) => ({ label: item.title, value: item.complete ? "Completed" : "Not completed" }))}
          />
          <Notice>
            {completionConfirmed ? "Staff confirmed workshop completion." : "No confirmed completion decision."}
          </Notice>
          <Button onClick={onReturn}>Return to my classes</Button>
        </Stack>
      </Surface>
    </PageFrame>
  );
}
