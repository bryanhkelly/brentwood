import { useState } from "react";
import type { CollectionView } from "@becomuna/brentwood";
import { referenceStorage } from "./reference-storage";

const prefix = "brentwood-reference:collection-view:";

/** Browser-local card or list choice for one reference collection; cards until the person changes it. */
export function useReferenceCollectionView(name: string) {
  const [view, setView] = useState<CollectionView>(() => {
    try {
      return referenceStorage.local.getItem(prefix + name) === "list" ? "list" : "cards";
    } catch {
      return "cards";
    }
  });
  function save(next: CollectionView) {
    setView(next);
    try {
      referenceStorage.local.setItem(prefix + name, next);
    } catch {
      // The choice still applies for this visit when browser storage is unavailable.
    }
  }
  return [view, save] as const;
}
