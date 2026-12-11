import { Button } from "../ui/button";
import { Stack, Surface } from "../ui/layout";
import { Notice } from "./notice";
import { PageFrame, PageHeader } from "./page-frame";
import { RecordFacts } from "./record-layout";
import type { ReactNode } from "react";

function CareFrame({
  title,
  width,
  children,
  notice,
}: {
  title: string;
  /** A learner's own request is a form; staff queues are collections. */
  width: "standard" | "wide";
  children: ReactNode;
  notice?: ReactNode;
}) {
  return (
    <PageFrame width={width}>
      <PageHeader title={title} />
      <Stack gap="relaxed">
        {notice}
        <Surface tone="panel" padding="standard">
          <Stack>{children}</Stack>
        </Surface>
      </Stack>
    </PageFrame>
  );
}

export type PersonalStudentCarePageProps = {
  status: "none" | "requested" | "reviewed";
  onRequest: () => void;
  notice?: ReactNode;
};
export function PersonalStudentCarePage({ status, onRequest, notice }: PersonalStudentCarePageProps) {
  return (
    <CareFrame title="Student care" width="standard" notice={notice}>
      <RecordFacts
        label="Learning support"
        items={[
          {
            label: "Request status",
            value:
              status === "none" ? "Not requested" : status === "requested" ? "Awaiting review" : "Reviewed by staff",
          },
        ]}
      />
      <Button disabled={status !== "none"} onClick={onRequest}>
        Request learning support
      </Button>
    </CareFrame>
  );
}

export type StudentServicesPageProps = {
  learner: string;
  status: PersonalStudentCarePageProps["status"];
  onReview: () => void;
  notice?: ReactNode;
};
export function StudentServicesPage({ learner, status, onReview, notice }: StudentServicesPageProps) {
  return (
    <CareFrame title="Student services" width="wide" notice={notice}>
      <RecordFacts
        label="Support queue"
        items={[
          { label: "Learner", value: learner },
          { label: "Open requests", value: status === "requested" ? "1" : "0" },
          { label: "Reviewed requests", value: status === "reviewed" ? "1" : "0" },
        ]}
      />
      <Button disabled={status !== "requested"} onClick={onReview}>
        Mark support request reviewed
      </Button>
    </CareFrame>
  );
}

export type SafeguardingWorkspacePageProps = {
  checklist: string;
  reviewed: boolean;
  canReview: boolean;
  onReview: () => void;
  notice?: ReactNode;
};
export function SafeguardingWorkspacePage({
  checklist,
  reviewed,
  canReview,
  onReview,
  notice,
}: SafeguardingWorkspacePageProps) {
  return (
    <CareFrame title="Safeguarding" width="wide" notice={notice}>
      {!canReview ? (
        <Notice>Restricted staff review is unavailable.</Notice>
      ) : (
        <>
          <RecordFacts
            label="Restricted staff review"
            items={[
              { label: "Checklist", value: checklist },
              { label: "Review status", value: reviewed ? "Reviewed" : "Pending" },
            ]}
          />
          <Button disabled={reviewed} onClick={onReview}>
            Record checklist review
          </Button>
        </>
      )}
    </CareFrame>
  );
}
