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
    <PageFrame>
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

export type DiscoveryPageProps = {
  offering: string;
  description: string;
  registrationOpen: boolean;
  onOpen: () => void;
  onRegister: () => void;
};

export function DiscoveryPage({ offering, description, registrationOpen, onOpen, onRegister }: DiscoveryPageProps) {
  return (
    <PageFrame>
      <PageHeader title="Discover" subtitle="Explore available learning opportunities." />
      <Surface tone="panel" padding="standard">
        <Stack gap="relaxed">
          <RecordFacts
            label="Learning offering"
            items={[
              { label: "Program", value: offering },
              { label: "Format", value: description },
              { label: "Registration", value: registrationOpen ? "Open" : "Closed" },
            ]}
          />
          <Button onClick={onOpen}>View offering</Button>
          <Button disabled={!registrationOpen} onClick={onRegister}>
            Register
          </Button>
        </Stack>
      </Surface>
    </PageFrame>
  );
}
