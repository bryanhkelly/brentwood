import { useId, useRef } from "react";
import type { Field } from "../ui/field";
import type { Input } from "../ui/input";
import type { Select } from "../ui/select";
import type { Stack, Surface } from "../ui/layout";
import type { Typography } from "../ui/typography";
import type { QueryState } from "./query-state";
import type { BrentwoodStrings } from "../ui/provider";
import type { ImageCrop, CropAspectRatio, ImageCropperProps } from "./image-cropper-model";

type CropControls = {
  Field: typeof Field;
  Input: typeof Input;
  Select: typeof Select;
  Stack: typeof Stack;
  Surface: typeof Surface;
  Typography: typeof Typography;
  QueryState: typeof QueryState;
};

const ratios: Record<Exclude<CropAspectRatio, "free">, number> = {
  "1:1": 1,
  "4:3": 4 / 3,
  "16:9": 16 / 9,
  "3:4": 3 / 4,
};
function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, Number.isFinite(value) ? value : min));
}
/** Clamp to supplied source-pixel bounds. The crop is a selection, not a saved or encoded file. */
function constrain(crop: ImageCrop, width: number, height: number, ratio: CropAspectRatio): ImageCrop {
  const aspect = ratio === "free" ? undefined : ratios[ratio];
  const w = clamp(
    crop.width,
    Math.min(1, width, aspect === undefined ? width : height * aspect),
    aspect === undefined ? width : Math.min(width, height * aspect),
  );
  const h = aspect === undefined ? clamp(crop.height, 1, height) : w / aspect;
  return { x: clamp(crop.x, 0, width - w), y: clamp(crop.y, 0, height - h), width: w, height: h };
}
/** Pixel-coordinate crop editor with keyboard-accessible numeric fields and an exact crop preview. */
export default function ImageCropperFields({
  src,
  alt,
  sourceWidth,
  sourceHeight,
  value,
  ratio,
  onChange,
  onRatioChange,
  disabled = false,
  interactive = false,
  controls,
  strings,
}: ImageCropperProps & { controls: CropControls; strings: Pick<BrentwoodStrings, "media"> }) {
  const { Field, Input, Select, Stack, Surface, Typography, QueryState } = controls;
  const clipId = useId();
  const drag = useRef<{ pointer: number; x: number; y: number; crop: ImageCrop; scale: number } | null>(null);
  if (!Number.isFinite(sourceWidth) || !Number.isFinite(sourceHeight) || sourceWidth < 1 || sourceHeight < 1)
    return (
      <QueryState
        state={{
          kind: "unavailable",
          message: strings.media.dimensionsUnavailable + " " + strings.media.dimensionsHint,
        }}
      />
    );
  const crop = constrain(value, sourceWidth, sourceHeight, ratio);
  function update(key: keyof ImageCrop, number: number) {
    if (Number.isFinite(number)) onChange(constrain({ ...crop, [key]: number }, sourceWidth, sourceHeight, ratio));
  }
  return (
    <Stack className="min-w-0">
      <Field label={strings.media.aspectRatio}>
        <Select
          value={ratio}
          disabled={disabled}
          onChange={(event) => {
            const next = event.target.value as CropAspectRatio;
            onRatioChange(next);
            onChange(constrain(crop, sourceWidth, sourceHeight, next));
          }}
        >
          <option value="free">{strings.media.ratioFree}</option>
          <option value="1:1">{strings.media.ratioSquare}</option>
          <option value="4:3">{strings.media.ratioLandscape}</option>
          <option value="16:9">{strings.media.ratioWide}</option>
          <option value="3:4">{strings.media.ratioPortrait}</option>
        </Select>
      </Field>
      <div className="grid min-w-0 grid-cols-1 gap-[var(--space-compact)] sm:grid-cols-2">
        {(
          [
            ["x", strings.media.crop_x, 0, sourceWidth - crop.width],
            ["y", strings.media.crop_y, 0, sourceHeight - crop.height],
            ["width", strings.media.crop_width, 1, sourceWidth],
            ["height", strings.media.crop_height, 1, sourceHeight],
          ] as const
        ).map(([key, label, min, max]) => (
          <Field key={key} label={strings.media.pixels(label)}>
            <Input
              type="number"
              min={min}
              max={max}
              step="any"
              value={Math.round(crop[key] * 100) / 100}
              disabled={disabled || (key === "height" && ratio !== "free")}
              onChange={(event) => update(key, event.target.valueAsNumber)}
            />
          </Field>
        ))}
      </div>
      {interactive && (
        <Stack gap="compact">
          <Field label={strings.media.cropZoom} description={strings.media.cropZoomHint}>
            <Input
              type="range"
              min={1}
              max={Math.max(1, Math.min(8, sourceWidth, sourceHeight))}
              step={0.01}
              disabled={disabled}
              value={Math.min(
                Math.max(1, Math.min(8, sourceWidth, sourceHeight)),
                (ratio === "free" ? sourceWidth : Math.min(sourceWidth, sourceHeight * ratios[ratio])) / crop.width,
              )}
              onChange={(event) => {
                const full = ratio === "free" ? sourceWidth : Math.min(sourceWidth, sourceHeight * ratios[ratio]);
                const width = full / event.target.valueAsNumber,
                  height = ratio === "free" ? (width * crop.height) / crop.width : width / ratios[ratio];
                onChange(
                  constrain(
                    { x: crop.x + (crop.width - width) / 2, y: crop.y + (crop.height - height) / 2, width, height },
                    sourceWidth,
                    sourceHeight,
                    ratio,
                  ),
                );
              }}
            />
          </Field>
          <svg
            role="img"
            aria-label={strings.media.cropSelection}
            viewBox={`0 0 ${sourceWidth} ${sourceHeight}`}
            className="block w-full max-h-[45dvh]"
            onPointerDown={(event) => {
              if (disabled || event.button !== 0) return;
              const svg = event.currentTarget,
                point = svg.createSVGPoint();
              point.x = event.clientX;
              point.y = event.clientY;
              const matrix = svg.getScreenCTM();
              if (!matrix) return;
              const p = point.matrixTransform(matrix.inverse());
              if (p.x < crop.x || p.x > crop.x + crop.width || p.y < crop.y || p.y > crop.y + crop.height) return;
              drag.current = {
                pointer: event.pointerId,
                x: event.clientX,
                y: event.clientY,
                crop,
                scale: Math.hypot(matrix.a, matrix.b),
              };
              svg.setPointerCapture(event.pointerId);
            }}
            onPointerMove={(event) => {
              const start = drag.current;
              if (disabled || !start || start.pointer !== event.pointerId || !start.scale) return;
              onChange(
                constrain(
                  {
                    ...start.crop,
                    x: start.crop.x + (event.clientX - start.x) / start.scale,
                    y: start.crop.y + (event.clientY - start.y) / start.scale,
                  },
                  sourceWidth,
                  sourceHeight,
                  ratio,
                ),
              );
            }}
            onPointerUp={() => {
              drag.current = null;
            }}
            onPointerCancel={() => {
              drag.current = null;
            }}
            onLostPointerCapture={() => {
              drag.current = null;
            }}
          >
            <image href={src} width={sourceWidth} height={sourceHeight} preserveAspectRatio="none" />
            <rect
              x={crop.x}
              y={crop.y}
              width={crop.width}
              height={crop.height}
              fill="none"
              strokeWidth={2}
              vectorEffect="non-scaling-stroke"
              className={disabled ? "stroke-[var(--on-media)]" : "stroke-[var(--on-media)] cursor-move touch-none"}
            />
            <rect
              x={crop.x}
              y={crop.y}
              width={crop.width}
              height={crop.height}
              fill="transparent"
              className={disabled ? "" : "cursor-move touch-none"}
            />
          </svg>
          <Typography as="p" variant="caption" tone="muted">
            {strings.media.cropHint}
          </Typography>
        </Stack>
      )}
      <Surface tone="subtle" padding="compact">
        <svg
          role="img"
          aria-label={strings.media.cropPreview(alt)}
          viewBox={[crop.x, crop.y, crop.width, crop.height].join(" ")}
          className="block max-h-[45dvh] w-full"
        >
          <defs>
            <clipPath id={clipId}>
              <rect x={crop.x} y={crop.y} width={crop.width} height={crop.height} />
            </clipPath>
          </defs>
          <image
            href={src}
            x="0"
            y="0"
            width={sourceWidth}
            height={sourceHeight}
            preserveAspectRatio="none"
            clipPath={"url(#" + clipId + ")"}
          />
        </svg>
      </Surface>
      <Typography as="p" variant="caption" tone="muted">
        {strings.media.cropSummary(Math.round(crop.width), Math.round(crop.height))}
      </Typography>
    </Stack>
  );
}
