import { useCoreBrentwood } from "../ui/core-context";
import type { ReportFormatOptions } from "./report-value-format";

/** Presentation only; the source measure supplies currency independently of locale. */
export function useReportFormatting(currency?: string): ReportFormatOptions {
  const { locale, strings } = useCoreBrentwood();
  return { locale, currency, unavailable: strings.common.unavailable };
}
