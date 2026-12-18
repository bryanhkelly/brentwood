import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Inline } from "../ui/layout";
import { Link } from "../ui/link";
import { DashboardLayout, DashboardPanel } from "./dashboard-layout";
import { EmptyState } from "./empty-state";
import { PageFrame, PageHeader } from "./page-frame";
import { QueryState, type QueryViewState } from "./query-state";
import { RecordList, RecordRow } from "./record-list";
import { StatusBadge } from "./workspace-panel";

export type WorkspaceHomeLink = { href: string; label: string };

export type WorkspaceHomeClass = {
  id: string;
  title: string;
  /** Readable enrollment state. */
  state: string;
  /** Readable credit mode. */
  creditMode: string;
  href: string;
};

export type WorkspaceHomeWorkItem = {
  key: string;
  title: string;
  /** Readable record state. */
  state: string;
  /** Readable record kind, such as "Teaching" or "Application". */
  kindLabel: string;
  /** The single next action for the record, when one is authorized. */
  action?: WorkspaceHomeLink;
};

export type WorkspaceHomeRecentDestination = {
  href: string;
  label: string;
  /** Readable destination kind. */
  kindLabel: string;
};

export type WorkspaceHomeHighlight = { id: string; title: string; href?: string };

export type WorkspaceHomePageProps = {
  frameId?: string;
  /** The person's given name; "there" is used when absent. */
  givenName?: string;
  organizationName?: string;
  workspace: QueryViewState;
  onRetry?: () => void;
  /** Authorized shortcuts, in order. */
  nextSteps: readonly WorkspaceHomeLink[];
  /** The learner's daily agenda, shown when the person has learning Classes. */
  learnerAgenda?: ReactNode;
  learningClasses: readonly WorkspaceHomeClass[];
  allClassesHref: string;
  findClassHref: string;
  /** Destinations opened in this workspace on this device. */
  recentDestinations: readonly WorkspaceHomeRecentDestination[];
  onClearRecentDestinations: () => void;
  otherWork: readonly WorkspaceHomeWorkItem[];
  highlights: QueryViewState;
  highlightItems: readonly WorkspaceHomeHighlight[];
  onRetryHighlights?: () => void;
  /** Present for organization administrators. */
  organizationsHref?: string;
};

/** The generic workspace home for people without a role-specific dashboard. */
export function WorkspaceHomePage({
  frameId,
  givenName,
  organizationName,
  workspace,
  onRetry,
  nextSteps,
  learnerAgenda,
  learningClasses,
  allClassesHref,
  findClassHref,
  recentDestinations,
  onClearRecentDestinations,
  otherWork,
  highlights,
  highlightItems,
  onRetryHighlights,
  organizationsHref,
}: WorkspaceHomePageProps) {
  const isEmpty = learningClasses.length === 0 && otherWork.length === 0;
  return (
    <PageFrame id={frameId} width="dashboard">
      <PageHeader
        title={`Welcome, ${givenName || "there"}`}
        subtitle={organizationName || "Select an authorized workspace to begin."}
      />
      <QueryState
        state={workspace.kind === "ready" ? { ...workspace, isEmpty } : workspace}
        onRetry={onRetry}
        empty={
          <EmptyState
            title="No assigned work yet"
            description="Classes, applications and duties assigned to you will appear here."
          />
        }
      >
        <DashboardLayout
          primary={
            <>
              {nextSteps.length > 0 && (
                <DashboardPanel title="Next steps" description="Shortcuts for the work in this workspace.">
                  <Inline>
                    {nextSteps.map((step) => (
                      <Button key={step.href} asChild variant="outline" size="sm">
                        <a href={step.href}>{step.label}</a>
                      </Button>
                    ))}
                  </Inline>
                </DashboardPanel>
              )}
              {learningClasses.length > 0 && learnerAgenda}
              <DashboardPanel
                title="My classes"
                description="Classes you are enrolled in."
                action={
                  <Button asChild variant="ghost" size="sm">
                    <a href={allClassesHref}>View all</a>
                  </Button>
                }
              >
                {learningClasses.length ? (
                  <RecordList label="My classes" presentation="plain">
                    {learningClasses.map((item) => (
                      <RecordRow
                        key={item.id}
                        title={item.title}
                        href={item.href}
                        detail={item.creditMode}
                        status={<StatusBadge>{item.state}</StatusBadge>}
                        actions={<Link href={item.href}>Continue learning</Link>}
                      />
                    ))}
                  </RecordList>
                ) : (
                  <EmptyState
                    title="No current classes"
                    description="Classes appear here once your enrollment is confirmed."
                    kind="first-use"
                    actions={
                      <Button asChild variant="outline" size="sm">
                        <a href={findClassHref}>Find a class</a>
                      </Button>
                    }
                  />
                )}
              </DashboardPanel>
              <DashboardPanel
                title="Recently viewed"
                description="Kept only on this device for this workspace."
                action={
                  recentDestinations.length ? (
                    <Button type="button" variant="ghost" size="sm" onClick={onClearRecentDestinations}>
                      Clear
                    </Button>
                  ) : undefined
                }
              >
                {recentDestinations.length ? (
                  <RecordList label="Recently viewed" presentation="plain">
                    {recentDestinations.map((item) => (
                      <RecordRow key={item.href} title={item.label} href={item.href} detail={item.kindLabel} />
                    ))}
                  </RecordList>
                ) : (
                  <EmptyState
                    title="Nothing viewed yet"
                    description="Classes, events and administration pages you open will appear here."
                    presentation="region"
                  />
                )}
              </DashboardPanel>
              {otherWork.length > 0 && (
                <DashboardPanel
                  title="Your work"
                  description="Classes, applications, sessions and family records in this workspace."
                >
                  <RecordList label="Your work" presentation="plain">
                    {otherWork.map((item) => (
                      <RecordRow
                        key={item.key}
                        title={item.title}
                        href={item.action?.href}
                        detail={item.kindLabel}
                        status={<StatusBadge>{item.state}</StatusBadge>}
                        actions={item.action ? <Link href={item.action.href}>{item.action.label}</Link> : undefined}
                      />
                    ))}
                  </RecordList>
                </DashboardPanel>
              )}
              <DashboardPanel title="Highlights" description="News and updates for this workspace.">
                <QueryState
                  state={
                    highlights.kind === "ready" ? { ...highlights, isEmpty: highlightItems.length === 0 } : highlights
                  }
                  onRetry={onRetryHighlights}
                  empty={<EmptyState title="No current highlights" kind="records" />}
                >
                  <RecordList label="Highlights" presentation="plain">
                    {highlightItems.map((item) => (
                      <RecordRow
                        key={item.id}
                        title={item.title}
                        actions={item.href ? <Link href={item.href}>Open highlight</Link> : undefined}
                      />
                    ))}
                  </RecordList>
                </QueryState>
              </DashboardPanel>
              {organizationsHref && (
                <DashboardPanel title="Administration" description="Organization settings, people and sites.">
                  <Button asChild variant="outline">
                    <a href={organizationsHref}>View organizations</a>
                  </Button>
                </DashboardPanel>
              )}
            </>
          }
        />
      </QueryState>
    </PageFrame>
  );
}
