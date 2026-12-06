export type DtcgValue = unknown;
export type DtcgToken = {
  $type: string;
  $value: DtcgValue;
  $extensions: Record<string, { cssVariable?: string; modes?: { dark?: DtcgValue } }>;
};
export type DtcgDocument = {
  $description: string;
  $extensions: Record<string, { modes: string[]; defaultMode: string; cssOnly: string[] }>;
  color: Record<string, DtcgToken & { $value: string | { colorSpace: string; components: number[]; hex: string } }>;
  dimension: Record<string, DtcgToken>;
  fontFamily: Record<string, DtcgToken & { $value: string[] }>;
  [group: string]: unknown;
};
export declare function declarations(body: string): Record<string, string>;
export declare function ruleBody(css: string, selector: string): string;
export declare function toToken(raw: string): { $type: string; $value: DtcgValue } | null;
export declare function buildTokens(css: string, options?: { name?: string; version?: string }): DtcgDocument;
