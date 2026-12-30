import { QrCode } from "lucide-react";
import { useState } from "react";
import type { QRCodeState } from "./link-sharing";
import type { ReactNode } from "react";
import type { PatternStrings } from "../ui/pattern-strings";

// The owner supplies shared controls, so this deferred module adds only its own composition.
export type LinkSharingControls = {
  useScopedBrentwood: typeof import("../ui/core-context").useScopedBrentwood;
  scopedStrings: Pick<PatternStrings, "sharing">;
  Surface: typeof import("../ui/layout").Surface;
  Stack: typeof import("../ui/layout").Stack;
  Inline: typeof import("../ui/layout").Inline;
  Typography: typeof import("../ui/typography").Typography;
  QueryState: typeof import("./query-state").QueryState;
  Button: typeof import("../ui/button").Button;
  pageQueryProps: typeof import("./window-state").pageQueryProps;
  MediaImage: typeof import("./media-image").MediaImage;
};

export type QRCodePanelContentProps = {
  title: string;
  state: QRCodeState;
  allowed?: boolean;
  onGenerate?: () => void;
  onRetry?: () => void;
  downloadName?: string;
  alternative?: ReactNode;
};

function localImage(src: string) {
  return /^(data:image\/png;base64,[A-Za-z0-9+/=]+|blob:)/.test(src) ? src : undefined;
}

function QRImage({
  controls,
  src,
  title,
  onRetry,
  downloadName,
}: {
  src: string;
  title: string;
  onRetry?: () => void;
  downloadName?: string;
} & { controls: LinkSharingControls }) {
  const { useScopedBrentwood, scopedStrings, QueryState, Stack, MediaImage, Button } = controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const [failed, setFailed] = useState(false);
  return failed ? (
    <QueryState
      state={{ kind: "error", message: "QR image unavailable." }}
      onRetry={
        onRetry
          ? () => {
              setFailed(false);
              onRetry();
            }
          : undefined
      }
    />
  ) : (
    <Stack align="center">
      <MediaImage
        alt={"QR code for " + title}
        src={src}
        width={240}
        height={240}
        fit="contain"
        className="can-code-surface h-auto p-[var(--space-compact)]"
        onError={() => setFailed(true)}
      />
      {downloadName && (
        <Button asChild variant="outline" size="sm">
          <a href={src} download={downloadName}>
            {strings.sharing.downloadPng}
          </a>
        </Button>
      )}
    </Stack>
  );
}

export function QRCodePanel({
  controls,
  title,
  state,
  allowed = false,
  onGenerate,
  onRetry,
  downloadName,
  alternative,
}: QRCodePanelContentProps & { controls: LinkSharingControls }) {
  const { useScopedBrentwood, scopedStrings, Surface, Stack, Inline, Typography, QueryState, Button, pageQueryProps } =
    controls;
  const { strings } = useScopedBrentwood(scopedStrings);
  const src = allowed && state.kind === "ready" ? localImage(state.imageSrc) : undefined;
  return (
    <Surface tone="panel" padding="standard">
      <Stack>
        <Inline>
          <QrCode aria-hidden="true" className="size-5" />
          <Typography as="h3" variant="subheading">
            {title}
          </Typography>
        </Inline>
        {!allowed ? (
          <QueryState state={{ kind: "restricted", message: strings.sharing.qrUnavailable }} />
        ) : state.kind === "idle" ? (
          <QueryState
            state={{ kind: "not-loaded", message: strings.sharing.showQr }}
            actions={
              <Button variant="outline" className="self-start" disabled={!onGenerate} onClick={onGenerate}>
                {strings.sharing.showQr}
              </Button>
            }
          />
        ) : state.kind === "loading" || state.kind === "failed" ? (
          <QueryState
            {...pageQueryProps(
              state.kind === "loading",
              state.kind === "failed" && state.detail,
              strings.sharing.preparingQr,
              "card",
              onRetry,
            )}
          />
        ) : state.kind === "ready" ? (
          src ? (
            <QRImage
              controls={controls}
              key={src}
              src={src}
              title={title}
              onRetry={onRetry}
              downloadName={downloadName}
            />
          ) : (
            <QueryState state={{ kind: "unavailable", message: strings.sharing.qrImageUnavailable }} />
          )
        ) : (
          <QueryState state={{ kind: "unavailable", message: state.detail }} />
        )}
        {allowed && alternative}
      </Stack>
    </Surface>
  );
}
