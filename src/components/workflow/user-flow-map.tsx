import type { ReactNode } from "react";
import { Stack, Surface, Inline } from "../ui/layout";
import { Typography } from "../ui/typography";
import { StatusBadge } from "../workspace/workspace-panel";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell, TableCaption } from "../ui/table";
export type UserFlowNode = {
  id: string;
  title: string;
  kind: "entry" | "task" | "decision" | "review" | "exit";
  state?: "not-started" | "active" | "complete" | "blocked";
  description?: string;
  owner?: string;
  action?: ReactNode;
};
export type UserFlowStage = { id: string; title: string; nodes: readonly UserFlowNode[] };
export type UserFlowTransition = { from: string; to: string; outcome?: string; condition?: string };
/** Read-only journey representation. The caller owns states and available navigation. */
export function UserFlowMap({
  title,
  stages,
  transitions = [],
  description,
}: {
  title: string;
  stages: readonly UserFlowStage[];
  transitions?: readonly UserFlowTransition[];
  description?: string;
}) {
  const nodes = new Map(stages.flatMap((stage) => stage.nodes.map((node) => [node.id, node] as const)));
  return (
    <section aria-label={title} className="min-w-0">
      <Stack>
        <Typography as="h2" variant="subheading">
          {title}
        </Typography>
        {description && <p>{description}</p>}
        {!stages.length ? (
          <p role="status">No workflow stages supplied.</p>
        ) : (
          <ol className="grid min-w-0 grid-cols-1 gap-3 lg:grid-cols-3">
            {stages.map((stage) => (
              <li key={stage.id}>
                <Surface tone="panel" padding="standard">
                  <Stack>
                    <Typography as="h3" variant="subheading">
                      {stage.title}
                    </Typography>
                    <ol className="space-y-3">
                      {stage.nodes.map((node) => (
                        <li key={node.id} className="min-w-0 border-t border-border pt-3 [overflow-wrap:anywhere]">
                          <Inline>
                            <Typography as="p" className="font-semibold">
                              {node.title}
                            </Typography>
                            {node.state && (
                              <StatusBadge
                                tone={
                                  node.state === "blocked"
                                    ? "attention"
                                    : node.state === "complete"
                                      ? "success"
                                      : "neutral"
                                }
                              >
                                {node.state.replaceAll("-", " ")}
                              </StatusBadge>
                            )}
                          </Inline>
                          <p className="text-xs text-muted-foreground">
                            {node.kind}
                            {node.owner ? " · " + node.owner : ""}
                          </p>
                          {node.description && <p className="text-sm">{node.description}</p>}
                          {node.action}
                        </li>
                      ))}
                    </ol>
                  </Stack>
                </Surface>
              </li>
            ))}
          </ol>
        )}
        {!!transitions.length && (
          <Table aria-label="Workflow transitions" scrollLabel="Workflow transitions scroll area">
            <TableCaption>Transitions and decision branches</TableCaption>
            <TableHeader>
              <TableRow>
                <TableHead>From</TableHead>
                <TableHead>To</TableHead>
                <TableHead>Outcome</TableHead>
                <TableHead>Condition</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transitions.map((edge, i) => (
                <TableRow key={i}>
                  <TableCell>{nodes.get(edge.from)?.title ?? "Unavailable step"}</TableCell>
                  <TableCell>{nodes.get(edge.to)?.title ?? "Unavailable step"}</TableCell>
                  <TableCell>{edge.outcome ?? "—"}</TableCell>
                  <TableCell>{edge.condition ?? "—"}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </Stack>
    </section>
  );
}
