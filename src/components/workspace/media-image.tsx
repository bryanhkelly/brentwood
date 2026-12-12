import { useState, type ImgHTMLAttributes, type ReactNode } from "react";
import { ImageOff } from "lucide-react";
import { cn } from "../../lib/utils";

/** Intentional proportions shared by identity, editorial and instructional imagery. */
export type MediaAspectRatio = "auto" | "square" | "portrait" | "landscape" | "wide" | "banner";
export type MediaFit = "cover" | "contain";
/** Image-space percentages. Values outside the image are clamped to its edges. */
export type MediaFocalPoint = { x: number; y: number };
export type MediaImageProps = {
  /** An authorized, already-resolved URL. Missing and failed sources use the fallback. */
  src?: string;
  /** Empty only when adjacent content supplies the complete accessible equivalent. */
  alt: string;
  ratio?: MediaAspectRatio;
  fit?: MediaFit;
  focalPoint?: MediaFocalPoint;
  /** Pass null when the surrounding composition already owns its fallback. */
  fallback?: ReactNode;
  /** Placement and allocated dimensions only; fit, ratio and focal point use their props. */
  className?: string;
} & Pick<
  ImgHTMLAttributes<HTMLImageElement>,
  "width" | "height" | "loading" | "decoding" | "srcSet" | "sizes" | "crossOrigin" | "onError"
>;

const ratioClasses: Record<MediaAspectRatio, string> = {
  auto: "",
  square: "aspect-square",
  portrait: "aspect-3/4",
  landscape: "aspect-4/3",
  wide: "aspect-video",
  banner: "aspect-3/1",
};

function focalPercentage(value: number) {
  return Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 50;
}

/** Sole raster-image primitive for Brentwood product presentations.
 * It owns proportional geometry, fit, focal preservation and source recovery.
 * The application supplies authorized renditions and alternative text. */
export function MediaImage({
  src,
  alt,
  ratio = "auto",
  fit = "cover",
  focalPoint,
  fallback,
  className,
  onError,
  ...native
}: MediaImageProps) {
  const [failedSrc, setFailedSrc] = useState<string>();
  const failed = !!src && failedSrc === src;
  const objectPosition = focalPoint ? `${focalPercentage(focalPoint.x)}% ${focalPercentage(focalPoint.y)}%` : undefined;
  const geometry = cn(
    "block max-w-full",
    ratioClasses[ratio],
    fit === "contain" ? "object-contain" : "object-cover",
    ratio !== "auto" && native.width !== undefined && native.height !== undefined && "h-auto",
    className,
  );
  if (!src || failed) {
    if (fallback === null) return null;
    return (
      <span
        data-media-fallback=""
        role={alt ? "img" : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
        className={cn(geometry, "flex items-center justify-center bg-muted text-muted-foreground")}
      >
        {fallback ?? <ImageOff aria-hidden="true" className="size-[var(--icon-size-prominent)]" />}
      </span>
    );
  }
  return (
    <img
      {...native}
      src={src}
      alt={alt}
      data-media-image=""
      data-fit={fit}
      className={geometry}
      style={objectPosition ? { objectPosition } : undefined}
      onError={(event) => {
        setFailedSrc(src);
        onError?.(event);
      }}
    />
  );
}
