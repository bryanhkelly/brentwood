import { useState } from "react";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import {
  ExternalLinkField,
  IntegrationConnectionCard,
  ExternalSessionCard,
  EmbeddedExperience,
  Stack,
  Button,
  type ExternalLinkState,
  type IntegrationConnectionState,
  type EmbeddedExperienceState,
} from "../../index";
const meta = { title: "03 Components/External integrations", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
const zoom = { id: "zoom", label: "Zoom" },
  teams = { id: "teams", label: "Microsoft Teams" };
function LinkExample() {
  const [value, setValue] = useState(""),
    [state, setState] = useState<ExternalLinkState>({ kind: "idle" });
  return (
    <Stack className="max-w-xl">
      <h2 className="text-lg font-semibold">External session setup</h2>
      <ExternalLinkField
        value={value}
        onChange={(next) => {
          setValue(next);
          setState({ kind: "idle" });
        }}
        state={state}
        onInspect={() =>
          setState({
            kind: "identified",
            provider: zoom,
            title: "Example community workshop",
            detail: "Illustrative application response, not a network lookup.",
          })
        }
      />
    </Stack>
  );
}
export const VisualReview: Story = { render: () => <LinkExample /> };
export const LinkInspection: Story = {
  render: () => <LinkExample />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const input = canvas.getByLabelText("External session URL");
    await expect(canvas.getByRole("button", { name: "Check link" })).toBeDisabled();
    await userEvent.type(input, "javascript:alert(1)");
    await expect(canvas.getByRole("button", { name: "Check link" })).toBeDisabled();
    await userEvent.clear(input);
    await userEvent.type(input, "https://example.org/meeting");
    await userEvent.click(canvas.getByRole("button", { name: "Check link" }));
    await expect(canvas.getByText("Provider identified")).toBeVisible();
    await expect(canvas.getByText("Zoom")).toBeVisible();
    await userEvent.clear(input);
    await expect(canvas.queryByText("Provider identified")).not.toBeInTheDocument();
  },
};
function Connection() {
  const [state, setState] = useState<IntegrationConnectionState>({ kind: "not-connected" });
  return (
    <Stack>
      <IntegrationConnectionCard
        provider={teams}
        state={state}
        onConnect={() => setState({ kind: "connecting" })}
        onDisconnect={() => setState({ kind: "disconnecting" })}
        onRecover={() => setState({ kind: "connecting" })}
      />
      <Button variant="outline" onClick={() => setState({ kind: "connected" })}>
        Observe confirmed connection
      </Button>
      <Button
        variant="outline"
        onClick={() => setState({ kind: "expired", detail: "Reconnect through the provider." })}
      >
        Observe expired connection
      </Button>
    </Stack>
  );
}
export const ConnectionLifecycle: Story = {
  render: () => <Connection />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await userEvent.click(canvas.getByRole("button", { name: "Connect" }));
    await expect(canvas.getByText("Connecting", { exact: true })).toBeVisible();
    await expect(canvas.queryByRole("button", { name: "Disconnect" })).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Observe confirmed connection" }));
    await expect(canvas.getByText("Connected", { exact: true })).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Observe expired connection" }));
    await expect(canvas.getByText("Connection expired")).toBeVisible();
    await userEvent.click(canvas.getByRole("button", { name: "Review connection" }));
    await expect(canvas.getByText("Connecting", { exact: true })).toBeVisible();
  },
};
function Session() {
  const [state, setState] = useState<EmbeddedExperienceState>({ kind: "idle" });
  return (
    <Stack>
      <ExternalSessionCard
        title="Example class session"
        provider={zoom}
        state={{ kind: "ready" }}
        joinHref="https://example.org/meeting"
        externalAllowed
        embedAllowed
        onOpenEmbedded={() =>
          setState({ kind: "blocked", message: "This provider cannot be embedded in the current context." })
        }
      />
      <EmbeddedExperience
        title="Meeting workspace"
        state={state}
        externalAllowed
        externalHref="https://example.org/meeting"
        onActivate={() => setState({ kind: "loading" })}
      />
    </Stack>
  );
}
export const EmbeddedFallback: Story = {
  render: () => <Session />,
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(
      canvas.queryByText("This provider cannot be embedded in the current context."),
    ).not.toBeInTheDocument();
    await userEvent.click(canvas.getByRole("button", { name: "Open in workspace" }));
    await expect(canvas.getByText("This provider cannot be embedded in the current context.")).toBeVisible();
    const link = within(canvas.getByRole("region", { name: "Meeting workspace" })).getByRole("link", {
      name: "Open in new tab",
    });
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", "noopener noreferrer");
  },
};
export const RestrictedDestinations: Story = {
  render: () => (
    <Stack>
      <ExternalSessionCard
        title="Restricted session"
        provider={teams}
        state={{ kind: "ready" }}
        joinHref="https://example.org/private"
      />
      <ExternalSessionCard
        title="Invalid destination"
        provider={zoom}
        state={{ kind: "ready" }}
        joinHref="https://user:password@example.org/"
        externalAllowed
      />
      <EmbeddedExperience title="Authorized embedded fixture" state={{ kind: "ready" }}>
        <p>Caller-rendered example content.</p>
      </EmbeddedExperience>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    await expect(canvas.queryByRole("link", { name: "Open in new tab" })).not.toBeInTheDocument();
    await expect(canvas.getByText("Caller-rendered example content.")).toBeVisible();
  },
};
