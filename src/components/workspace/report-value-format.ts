/** Presentation units. Values stay in source units; percentages are 0..100.
 * Currency is an explicit source unit, never inferred from locale or converted. */
export type ReportValueFormat =
  | "count" | "decimal" | "percent" | "usd" | "currency" | "hours" | "minutes" | "ratio"
  | "signed-count" | "signed-decimal" | "signed-usd" | "signed-currency" | "percentage-points";

export type ReportFormatOptions = {
  locale?: string;
  currency?: string;
  unavailable?: string;
  percentagePointLabel?: string;
};

const genericCurrency = (format: ReportValueFormat) => format === "currency" || format === "signed-currency";
const usd = (format: ReportValueFormat) => format === "usd" || format === "signed-usd";
const currencyFormat = (format: ReportValueFormat) => genericCurrency(format) || usd(format);
let supportedCurrencies: Set<string> | undefined;
function currencyCode(format: ReportValueFormat, currency?: string): string | undefined {
  if (usd(format)) return currency === undefined || currency === "USD" ? "USD" : undefined;
  if (!genericCurrency(format) || !currency || !/^[A-Z]{3}$/.test(currency)) return undefined;
  supportedCurrencies ??= new Set(Intl.supportedValuesOf("currency"));
  return supportedCurrencies.has(currency) ? currency : undefined;
}

export function validReportCurrency(format: ReportValueFormat = "count", currency?: string) {
  return !currencyFormat(format) || currencyCode(format, currency) !== undefined;
}
export function isSignedReportFormat(format: ReportValueFormat = "count") {
  return format === "signed-count" || format === "signed-decimal" || format === "signed-usd" ||
    format === "signed-currency" || format === "percentage-points";
}
export function isIntegerReportFormat(format: ReportValueFormat = "count") {
  return format === "count" || format === "signed-count";
}
export function isReportValue(value: unknown, format: ReportValueFormat = "count"): value is number {
  return typeof value === "number" && Number.isFinite(value) && (isSignedReportFormat(format) || value >= 0) &&
    (!isIntegerReportFormat(format) || Number.isSafeInteger(value)) && (format !== "percent" || value <= 100) &&
    (format !== "percentage-points" || Math.abs(value) <= 100);
}

const unavailable = (options: ReportFormatOptions) => options.unavailable ?? "Unavailable";
function numberFormat(locale: string, options: Intl.NumberFormatOptions) {
  try { return new Intl.NumberFormat(locale, options); }
  catch { return new Intl.NumberFormat("en-US", options); }
}
function magnitudeText(value: number, format: ReportValueFormat, options: ReportFormatOptions, axis = false) {
  const locale = options.locale ?? "en-US";
  const compact = axis && value >= 1000 && format !== "percent" && format !== "percentage-points";
  const numeric: Intl.NumberFormatOptions = {
    ...(compact ? { notation: "compact" as const } : {}),
    maximumFractionDigits: compact ? 1 : !axis && isIntegerReportFormat(format) ? 0 : 2,
  };
  const currency = currencyCode(format, options.currency);
  if (currencyFormat(format)) {
    if (!currency) return unavailable(options);
    return numberFormat(locale, {
      style: "currency", currency,
      ...(axis ? { ...numeric, minimumFractionDigits: 0 } : {}),
    }).format(value);
  }
  if (format === "percent") {
    return numberFormat(locale, { style: "percent", maximumFractionDigits: 2 }).format(value / 100);
  }
  if ((format === "hours" || format === "minutes") && locale !== "en-US") {
    return numberFormat(locale, {
      ...numeric, style: "unit", unit: format === "hours" ? "hour" : "minute", unitDisplay: "short",
    }).format(value);
  }
  const text = numberFormat(locale, numeric).format(value);
  switch (format) {
    case "percentage-points": return text + " " + (options.percentagePointLabel ?? "pp");
    case "hours": return text + " h";
    case "minutes": return text + " min";
    case "ratio": return text + ":1";
    default: return text;
  }
}

export function formatReportValue(value: number | null | undefined, format: ReportValueFormat = "count", options: ReportFormatOptions = {}) {
  if (!isReportValue(value, format) || !validReportCurrency(format, options.currency)) return unavailable(options);
  return (value < 0 ? "−" : "") + magnitudeText(Math.abs(value), format, options);
}
export function formatReportAxis(value: number, format: ReportValueFormat = "count", options: ReportFormatOptions = {}) {
  if (!Number.isFinite(value) || (value < 0 && !isSignedReportFormat(format)) || !validReportCurrency(format, options.currency)) return "";
  // Numeric axes can generate fractional ticks even for counts.
  return (value < 0 ? "−" : "") + magnitudeText(Math.abs(value), format, options, true);
}
export function reportValueComparison(current: number | null | undefined, prior: number | null | undefined, format: ReportValueFormat = "count") {
  if (!isReportValue(current, format) || !isReportValue(prior, format)) return null;
  const change = current - prior;
  const relative = prior <= 0 || format === "percentage-points" ? null : change / prior * 100;
  return { current, prior, change, relativePercent: relative !== null && Number.isFinite(relative) ? relative : null };
}
export function formatReportChange(change: number, format: ReportValueFormat = "count", options: ReportFormatOptions = {}) {
  if (!Number.isFinite(change) || !validReportCurrency(format, options.currency)) return unavailable(options);
  if (format !== "percent" && format !== "percentage-points" && !isReportValue(Math.abs(change), format)) return unavailable(options);
  const sign = change > 0 ? "+" : change < 0 ? "−" : "";
  return sign + magnitudeText(Math.abs(change), format === "percent" ? "percentage-points" : format, options);
}
export function reportTargetAttainment(value: number | null, target: number, format: ReportValueFormat = "count") {
  if (isSignedReportFormat(format) || !isReportValue(value, format) || !isReportValue(target, format) || target === 0) return null;
  const percent = value / target * 100;
  return Number.isFinite(percent) ? { percent, visualValue: Math.min(value, target) } : null;
}
/** Relative change may exceed 100%; percentage-point values use formatReportChange. */
export function formatReportRelativeChange(change: number, options: ReportFormatOptions = {}) {
  if (!Number.isFinite(change)) return unavailable(options);
  const rounded = Number(Math.abs(change).toFixed(1));
  return (rounded === 0 ? "" : change > 0 ? "+" : "−") +
    numberFormat(options.locale ?? "en-US", { style: "percent", maximumFractionDigits: 1 }).format(rounded / 100);
}
