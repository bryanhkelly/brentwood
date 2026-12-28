/** Extra interface-text namespaces loaded with the layer or page that reads them.
 * The patterns dictionary stays free of domain and page-only copy. */
const registered: Record<string, unknown> = {};
let revision = 0;
const listeners = new Set<() => void>();

export function registerLayerStrings(partial: object) {
  if (!Object.entries(partial).some(([key, value]) => registered[key] !== value)) return;
  Object.assign(registered, partial);
  revision++;
  for (const listener of listeners) listener();
}

export function registeredLayerStrings(): Record<string, unknown> {
  return registered;
}

export function layerStringRevision(): number {
  return revision;
}

export function subscribeLayerStrings(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}
