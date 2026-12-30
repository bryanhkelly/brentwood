import { expect, waitFor } from "storybook/test";

/** Waits for panels that load on demand (DeferredContent) to replace their loading message. */
export async function deferredContentLoaded(root: HTMLElement) {
  await waitFor(() => expect(root.querySelector('[aria-busy="true"]')).toBeNull(), { timeout: 5000 });
}
