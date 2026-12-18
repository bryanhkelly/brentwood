import { Button } from "../ui/button";
import { Grid, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import { Panel } from "./workspace-panel";

/** One report a reporting page can open, already described and authorized by the caller. */
export type IntelligenceReportLink = {
  id: string;
  title: string;
  description: string;
  /** Where the report's data comes from, such as "Connected source" or "Governed service pending". */
  availability: string;
  href: string;
  /** Such as "Open report", or "View report definition" for a report without a connected source. */
  actionLabel: string;
};

/** Report cards shared by the intelligence and report center pages. Not a public export. */
export function IntelligenceReportCards({ reports }: { reports: readonly IntelligenceReportLink[] }) {
  return (
    <Grid columns={3}>
      {reports.map((report) => (
        <Panel key={report.id} title={report.title} description={report.description}>
          <Stack>
            <Typography as="p" variant="body">
              {report.availability}
            </Typography>
            <Button asChild variant="outline" className="self-start">
              <a href={report.href}>{report.actionLabel}</a>
            </Button>
          </Stack>
        </Panel>
      ))}
    </Grid>
  );
}
