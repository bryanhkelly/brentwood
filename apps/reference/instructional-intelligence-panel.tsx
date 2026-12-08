import {
  DashboardPanel,
  DashboardPreviewList,
  Grid,
  Link,
  MetricCard,
  Notice,
  ReportChart,
  ReportMatrix,
  Stack,
  Typography,
} from "@becomuna/brentwood";
import { instructionalEvidence } from "./instructional-intelligence";
import { routes } from "./routes";
import type { PilotState } from "./state";
import { teachingPortfolio, type TeachingRole } from "./teaching-state";

export function InstructionalIntelligencePanel({
  state,
  teachingRole,
  classId,
  expanded = false,
}: {
  state: PilotState;
  teachingRole: TeachingRole;
  classId?: string;
  expanded?: boolean;
}) {
  const rows = teachingPortfolio(state, teachingRole)
    .filter((item) => !classId || item.id === classId)
    .flatMap((item) => {
      const evidence = instructionalEvidence(state, teachingRole, item.id);
      return evidence ? [evidence] : [];
    });
  return (
    <DashboardPanel
      title={classId ? "Class intelligence" : "Instructional intelligence"}
      description="Current evidence for your assigned classes."
    >
      <Stack gap="standard">
        {rows.length === 0 && <Notice>No assigned classes with instructional evidence yet.</Notice>}
        {rows.map((row) => (
          <DashboardPanel
            key={row.entry.id}
            title={row.entry.title}
            action={!classId ? <Link href={"#" + row.entry.path}>Open class</Link> : undefined}
          >
            <Stack gap="standard">
              <Grid columns={3} gap="compact">
                {row.measures
                  .filter((item) =>
                    [
                      "registrations",
                      "attendance",
                      "released",
                      "teacher-feedback",
                      "reviewed",
                      "learner-feedback",
                    ].includes(item.id),
                  )
                  .map((item) => (
                    <MetricCard
                      key={item.id}
                      surface="plain"
                      emphasis="compact"
                      label={item.label}
                      value={item.value ?? "Unavailable"}
                    />
                  ))}
              </Grid>
              {expanded && (
                <>
                  {row.sessions.length > 0 && (
                    <ReportChart
                      headingLevel="h3"
                      compact
                      exactValues="disclosure"
                      spec={{
                        kind: "stacked",
                        title: "Session participation",
                        description: "Recorded outcomes and unrecorded roster entries are separate.",
                        valueLabel: "Roster entries",
                        population: "Represented class roster for each session",
                        series: [
                          { id: "present", label: "Present or late" },
                          { id: "absent", label: "Absent" },
                          { id: "excused", label: "Excused" },
                          { id: "unrecorded", label: "Unrecorded" },
                        ],
                        rows: row.sessions.map((session) => ({
                          id: session.id,
                          label: session.label,
                          total: session.present + session.absent + session.excused + session.unrecorded,
                          values: [session.present, session.absent, session.excused, session.unrecorded],
                        })),
                      }}
                    />
                  )}
                  {row.sessions.length > 0 && (
                    <ReportMatrix
                      title="Attendance by session"
                      columns={[
                        { id: "present", label: "Present or late", format: "count" },
                        { id: "absent", label: "Absent", format: "count" },
                        { id: "excused", label: "Excused", format: "count" },
                        { id: "unrecorded", label: "Unrecorded", format: "count" },
                      ]}
                      rows={row.sessions.map((session) => ({
                        id: session.id,
                        label: session.label,
                        values: {
                          present: session.present,
                          absent: session.absent,
                          excused: session.excused,
                          unrecorded: session.unrecorded,
                        },
                      }))}
                    />
                  )}
                  <ReportMatrix
                    title="Instructional evidence"
                    columns={[{ id: "value", label: "Records", format: "count" }]}
                    rows={row.measures.map((item) => ({
                      id: item.id,
                      label: item.label,
                      values: { value: item.value },
                    }))}
                  />
                  <Typography as="p" tone="muted">
                    Teacher feedback means released assignment feedback. Learner feedback means consented class
                    reflections and is withheld for small populations. Recorded activity is not an official outcome.
                    Unrecorded attendance is not absence.
                  </Typography>
                </>
              )}
              {row.work.length > 0 && (
                <DashboardPreviewList
                  items={row.work
                    .slice(0, 3)
                    .map((item) => ({
                      id: item.id,
                      title: item.title,
                      description: item.detail,
                      href: "#" + item.path,
                    }))}
                />
              )}
            </Stack>
          </DashboardPanel>
        ))}
        {!expanded && <Link href={"#" + routes.scopedReporting.path}>Explore instructional reporting</Link>}
      </Stack>
    </DashboardPanel>
  );
}
