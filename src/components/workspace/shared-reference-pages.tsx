import { useId } from "react";
import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { CardCollection, EntityCard, RecordFacts } from "./record-layout";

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

type DiscoveryOffering = {
  offering: string;
  description: string;
  registrationOpen: boolean;
  registrationLabel?: string;
  onOpen: () => void;
  onRegister: () => void;
};

export type DiscoveryPageProps = DiscoveryOffering & {
  additionalOfferings?: readonly (DiscoveryOffering & { id: string })[];
};

export function DiscoveryPage({ additionalOfferings = [], ...primary }: DiscoveryPageProps) {
  return (
    <PageFrame>
      <PageHeader presentation="collection" title="Discover" subtitle="Explore available learning opportunities." />
      <CardCollection arrangement="list" label="Learning offerings">
        {[{ ...primary, id: "primary" }, ...additionalOfferings].map((item) => (
          <EntityCard
            key={item.id}
            title={item.offering}
            headingLevel="h2"
            facts={[
              { label: "Format", value: item.description },
              {
                label: "Registration",
                value: item.registrationLabel ?? (item.registrationOpen ? "Open" : "Closed"),
              },
            ]}
            actions={
              <>
                <Button variant="outline" onClick={item.onOpen}>
                  View offering
                </Button>
                <Button disabled={!item.registrationOpen} onClick={item.onRegister}>
                  Register
                </Button>
              </>
            }
          />
        ))}
      </CardCollection>
    </PageFrame>
  );
}
