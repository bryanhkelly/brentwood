import { useId } from "react";
import { Button } from "../ui/button";
import { Inline, Stack } from "../ui/layout";
import { Typography } from "../ui/typography";
import type { AdministrationFormState } from "./administration-command-form";
import { AdministrationFieldForm } from "./administration-field-form";
import { DirectoryTable } from "./directory-table";
import { EmptyState } from "./empty-state";
import { Notice } from "./notice";
import { PageFrame, PageHeader, type PageFrameOptions } from "./page-frame";
import { Panel, StatusBadge } from "./workspace-panel";

/** One AI provider Ask could use. `connected` means its key is in place; the key itself never reaches this page. */
export type AskProviderOption = { id: string; name: string; connected: boolean; model?: string };

/** The provider and model that answer questions, and whether children's details may be sent to it. */
export type AskSettingsDraft = { provider: string; model: string; childDetails: boolean };

export type AskSettingsPageProps = PageFrameOptions & {
  providers: readonly AskProviderOption[];
  /** The provider answering now. */
  activeProvider?: string;
  /** The caller owns the draft and its validation, and supplies the saved model when the provider changes. */
  settings: AdministrationFormState<AskSettingsDraft>;
  /** Who last changed the settings and when, already formatted. */
  lastChanged?: string;
  loading?: boolean;
  loadFailure?: { message: string; onRetry: () => void };
  /** False when this person may not manage Ask; the page then shows only that it is unavailable. */
  available?: boolean;
};

/** Platform administrators choose the AI provider behind Ask and what it may receive. */
export function AskSettingsPage({
  providers,
  activeProvider,
  settings,
  lastChanged,
  loading = false,
  loadFailure,
  available = true,
  frameId,
}: AskSettingsPageProps) {
  const titleId = useId();
  if (!available)
    return (
      <PageFrame id={frameId}>
        <EmptyState title="Ask settings unavailable" kind="records" />
      </PageFrame>
    );
  const active = providers.find((provider) => provider.id === activeProvider);
  return (
    <PageFrame id={frameId} width="standard" aria-labelledby={titleId}>
      <PageHeader
        titleId={titleId}
        title="Ask settings"
        subtitle="Choose which AI provider answers questions in Ask, and what it may receive."
      />
      {loadFailure ? (
        <Notice tone="danger">
          <Stack gap="compact">
            <span>{loadFailure.message}</span>
            <Inline>
              <Button variant="outline" onClick={loadFailure.onRetry}>
                Try again
              </Button>
            </Inline>
          </Stack>
        </Notice>
      ) : loading ? (
        <Typography as="p" variant="body" tone="muted" role="status">
          Loading Ask settings…
        </Typography>
      ) : (
        <Stack gap="relaxed">
          {active && !active.connected && (
            <Notice tone="attention">
              {active.name} is not connected, so Ask can&apos;t answer questions. Connect it, or choose another
              provider.
            </Notice>
          )}
          <Panel title="Answers" description="Changes apply to the next question anyone asks.">
            <Stack>
              <AdministrationFieldForm
                label="Answers"
                state={settings}
                submitLabel="Save settings"
                fields={[
                  {
                    key: "provider",
                    label: "AI provider",
                    kind: "select",
                    required: true,
                    options: providers
                      .filter((provider) => provider.connected || provider.id === activeProvider)
                      .map((provider) => ({ value: provider.id, label: provider.name })),
                    description: "Only connected providers are listed.",
                  },
                  {
                    key: "model",
                    label: "Model",
                    required: true,
                    description: "Copy the model name exactly as the provider lists it.",
                  },
                  {
                    key: "childDetails",
                    label: "Send children's details to the AI provider",
                    kind: "checkbox",
                    description:
                      "When off, Ask leaves out children's names and records. It can't remove details a person types into a question.",
                  },
                ]}
              />
              {lastChanged && (
                <Typography as="p" variant="caption" tone="muted">
                  {lastChanged}
                </Typography>
              )}
            </Stack>
          </Panel>
          <Panel title="Providers" description="A provider is connected once its key is added to the hosting service.">
            <DirectoryTable
              label="AI providers"
              caption="AI providers and whether each is connected"
              rows={providers}
              rowKey={(row) => row.id}
              columns={[
                { id: "name", title: "Provider", render: (row) => row.name },
                {
                  id: "status",
                  title: "Status",
                  render: (row) => (
                    <StatusBadge tone={row.connected ? "success" : "neutral"}>
                      {row.connected ? "Connected" : "Not connected"}
                    </StatusBadge>
                  ),
                },
                { id: "model", title: "Model", render: (row) => row.model ?? "Not chosen" },
              ]}
            />
          </Panel>
        </Stack>
      )}
    </PageFrame>
  );
}
