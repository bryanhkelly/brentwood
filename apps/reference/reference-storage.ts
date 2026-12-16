/**
 * Browser-only persistence for the private reference app. Storage access is lazy because
 * browsers can reject access to storage itself, not just individual reads and writes.
 * Errors deliberately propagate to the owning workflow so its existing failure or fallback
 * policy remains intact. This is not a production persistence or authentication adapter.
 */
type StorageAccess = () => Pick<Storage, "getItem" | "setItem" | "removeItem">;

function createStoragePort(access: StorageAccess) {
  return {
    getItem: (key: string) => access().getItem(key),
    setItem: (key: string, value: string) => access().setItem(key, value),
    removeItem: (key: string) => access().removeItem(key),
    keys: () => Object.keys(access()),
  };
}

export function createReferenceStorage(local: StorageAccess, session: StorageAccess) {
  return { local: createStoragePort(local), session: createStoragePort(session) };
}

export const referenceStorage = createReferenceStorage(
  () => window.localStorage,
  () => window.sessionStorage,
);
