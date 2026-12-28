import { useRef, useState, type ReactNode } from "react";
import { Check, Copy, QrCode } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { useScopedBrentwood } from "../ui/core-context";
import { sharingStrings } from "../ui/pattern-strings";
import { MediaImage } from "./media-image";

const scopedStrings = { sharing: sharingStrings };
/** Presentation safety only; the owner determines whether a destination is shareable. */
function approvedUrl(value: string | undefined) {
  try {
    const url = new URL(value ?? "");
    return url.protocol === "https:" && !url.username && !url.password ? url.href : undefined;
  } catch {
    return undefined;
  }
}
function CopySession({
  url,
  label,
  disabled,
  accessLabel,
  writeText,
}: {
  url: string;
  label: string;
  disabled: boolean;
  accessLabel?: string;
  writeText?: (text: string) => Promise<void>;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const [state, setState] = useState<"idle" | "copying" | "copied" | "manual">("idle");
  const inFlight = useRef(false);
  async function copy() {
    if (disabled || inFlight.current) return;
    inFlight.current = true;
    setState("copying");
    try {
      await (writeText ? writeText(url) : navigator.clipboard.writeText(url));
      setState("copied");
    } catch {
      setState("manual");
    } finally {
      inFlight.current = false;
    }
  }
  return (
    <Stack gap="compact">
      <Button
        variant="outline"
        size="sm"
        className="self-start"
        disabled={disabled || state === "copying"}
        onClick={() => void copy()}
      >
        {state === "copied" ? <Check aria-hidden="true" /> : <Copy aria-hidden="true" />}
        {state === "copied" ? strings.sharing.copied : label}
      </Button>
      {!disabled && (
        <>
          <p role="status" aria-atomic="true" className="text-xs text-muted-foreground">
            {state === "copying"
              ? strings.sharing.copying
              : state === "copied"
                ? strings.sharing.linkCopied
                : state === "manual"
                  ? strings.sharing.clipboardUnavailable
                  : ""}
          </p>
          {state === "manual" && (
            <Input
              aria-label={strings.sharing.manualCopy}
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
            />
          )}
          {accessLabel && (
            <Typography as="p" variant="caption" tone="muted">
              {accessLabel}
            </Typography>
          )}
        </>
      )}
    </Stack>
  );
}
/** Only a caller-approved absolute HTTPS URL may be copied; no origin discovery, token creation or share authorization. */
export function CopyLinkButton({
  url,
  allowed = false,
  disabled = false,
  label: labelProp,
  accessLabel,
  writeText,
}: {
  url?: string;
  allowed?: boolean;
  disabled?: boolean;
  label?: string;
  accessLabel?: string;
  /** Optional host clipboard adapter; called directly from the user gesture. */
  writeText?: (text: string) => Promise<void>;
}) {
  const { strings } = useScopedBrentwood(scopedStrings);
  const label = labelProp ?? strings.sharing.copyLink;
  const safe = allowed ? approvedUrl(url) : undefined;
  return safe ? (
    <CopySession
      key={safe}
      url={safe}
      label={label}
      disabled={disabled}
      accessLabel={accessLabel}
      writeText={writeText}
    />
  ) : (
    <Stack gap="compact">
      <Button variant="outline" size="sm" className="self-start" disabled>
        <Copy aria-hidden="true" />
        {label}
      </Button>
      <Typography as="p" variant="caption" tone="muted">
        {strings.sharing.linkUnavailable}
      </Typography>
    </Stack>
  );
}
export type QRCodeState =
  | { kind: "idle" }
  | { kind: "loading" }
  | { kind: "ready"; imageSrc: string }
  | { kind: "failed"; detail: string }
  | { kind: "unavailable"; detail: string };
function localImage(src: string) {
  return /^(data:image\/png;base64,[A-Za-z0-9+/=]+|blob:)/.test(src) ? src : undefined;
}
function QRImage({
  src,
  title,
  onRetry,
  downloadName,
}: {
  src: string;
  title: string;
  onRetry?: () => void;
  downloadName?: string;
}) {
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
/** Hosts a locally generated QR image supplied by the owner. No QR encoding, remote QR service,
 * secret handling, URL creation or eligibility inference. The owner binds image to destination. */
export function QRCodePanel({
  title,
  state,
  allowed = false,
  onGenerate,
  onRetry,
  downloadName,
  alternative,
}: {
  title: string;
  state: QRCodeState;
  allowed?: boolean;
  onGenerate?: () => void;
  onRetry?: () => void;
  downloadName?: string;
  alternative?: ReactNode;
}) {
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
            <QRImage key={src} src={src} title={title} onRetry={onRetry} downloadName={downloadName} />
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
