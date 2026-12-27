import type { MouseEvent } from "react";
import { describe, expect, it } from "vitest";
import { isProductNavigationActivation } from "../../src/components/workspace/product-navigation";

const activation = (changes: Partial<MouseEvent<HTMLAnchorElement>> = {}) =>
  ({
    defaultPrevented: false,
    button: 0,
    metaKey: false,
    ctrlKey: false,
    shiftKey: false,
    altKey: false,
    ...changes,
  }) as MouseEvent<HTMLAnchorElement>;

describe("product navigation activation", () => {
  it("offers plain primary activation to the application", () => {
    expect(isProductNavigationActivation(activation())).toBe(true);
  });

  it.each([
    { defaultPrevented: true },
    { button: 1 },
    { button: 2 },
    { metaKey: true },
    { ctrlKey: true },
    { shiftKey: true },
    { altKey: true },
  ])("preserves browser-owned or canceled activation: %j", (changes) => {
    expect(isProductNavigationActivation(activation(changes))).toBe(false);
  });
});
