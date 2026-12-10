export type ComponentUsage = {
  use: string;
  avoid: string;
  instead: readonly (readonly [component: string, when: string])[];
};
export declare const COMPONENT_USAGE: Readonly<Record<string, ComponentUsage>>;
export declare const FAMILY_GUIDANCE_ONLY: ReadonlySet<string>;
