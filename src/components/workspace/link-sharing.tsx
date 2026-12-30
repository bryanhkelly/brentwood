import { useRef, useState } from "react";
import { Check, Copy } from "lucide-react";
import { Button } from "../ui/button";
import { Input } from "../ui/input";
import { Stack, Inline, Surface } from "../ui/layout";
import { Typography } from "../ui/typography";
import { QueryState } from "./query-state";
import { pageQueryProps } from "./window-state";
import { useScopedBrentwood } from "../ui/core-context";
import { sharingStrings } from "../ui/pattern-strings";
import { MediaImage } from "./media-image";
import { DeferredContent } from "./deferred-feature-boundary";
import type { LinkSharingControls, QRCodePanelContentProps } from "./link-sharing-content";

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

// Shared controls stay in the initial graph, not a new common dependency chunk.
const controls: LinkSharingControls = {
  useScopedBrentwood,
  scopedStrings,
  Surface,
  Stack,
  Inline,
  Typography,
  QueryState,
  Button,
  pageQueryProps,
  MediaImage,
};

const loadQRCodePanel = () => import("./link-sharing-content").then((module) => ({ default: module.QRCodePanel }));
/** Hosts a locally generated QR image supplied by the owner. No QR encoding, remote QR service,
 * secret handling, URL creation or eligibility inference. The owner binds image to destination. */
export function QRCodePanel(props: QRCodePanelContentProps) {
  return <DeferredContent load={loadQRCodePanel} props={{ ...props, controls }} />;
}
