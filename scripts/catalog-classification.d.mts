export type CatalogLayer = "core" | "pattern" | "domain" | "analytics";
export type CatalogStability = "foundation-candidate" | "candidate" | "experimental";
export declare const LAYERS: readonly CatalogLayer[];
export declare const STABILITIES: readonly CatalogStability[];
export declare function layerOf(modulePath: string, name: string): CatalogLayer;
export declare function stabilityOf(modulePath: string, name: string): CatalogStability;
