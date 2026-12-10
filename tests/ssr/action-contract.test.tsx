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

test("Button uses foundation typography and rejects competing presentation on native and slotted commands", () => {
  expect(renderToString(<Button size="sm">Compact</Button>)).toContain('data-type="caption"');
  expect(renderToString(<Button>Default</Button>)).toContain('data-type="label"');
  expect(() => renderToString(<Button className="md:font-bold!">Save</Button>)).toThrow("foundation contract");
  expect(() => renderToString(<Button style={{ fontSize: 18 }}>Save</Button>)).toThrow("foundation contract");
  expect(() =>
    renderToString(
      <Button asChild>
        <a href="#preview" className="text-xs">
          Preview
        </a>
      </Button>,
    ),
  ).toThrow("foundation contract");
});
