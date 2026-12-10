import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Button } from "../../src/components/ui/button";

test("icon actions cannot redefine the canonical hit area through class or inline geometry", () => {
  const className = ["relative", "md:size-11"].join(" ");
  expect(() => renderToString(<Button size="icon" className={className} aria-label="Open" />)).toThrow(
    "Button: icon geometry",
  );
  expect(() => renderToString(<Button size="icon-comfortable" style={{ width: 24 }} aria-label="Open" />)).toThrow(
    "Button: icon geometry",
  );
  expect(() =>
    renderToString(
      <Button asChild size="icon">
        <a href="#record" aria-label="Open" className="h-6" />
      </Button>,
    ),
  ).toThrow("Button: icon geometry");
});

test("icon actions retain composition classes and canonical size choices", () => {
  const html = renderToString(<Button size="icon-comfortable" className="relative -me-2" aria-label="Open" />);
  expect(html).toContain("size-[var(--control-height-comfortable)]");
  expect(html).toContain("relative -me-2");
  expect(html).toContain('aria-label="Open"');
});
