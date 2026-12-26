/** Extra interface-text namespaces loaded with the layer or page that reads them.
 * The patterns dictionary stays free of domain and page-only copy. */
const registered: Record<string, unknown> = {};

export function registerLayerStrings(partial: object) {
  Object.assign(registered, partial);
}

export function registeredLayerStrings(): Record<string, unknown> {
  return registered;
}
