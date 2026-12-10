import type { CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Typography } from "../../src/components/ui/typography";
import { Label } from "../../src/components/ui/label";
import { Stack, Inline, Grid, Surface } from "../../src/components/ui/layout";
import { PageTitle } from "../../src/components/workspace/page-frame";
import { ProductIcon } from "../../src/components/ui/product-icon";

test("dynamic inline typography cannot bypass the canonical roles", () => {
  const style = { fontSize: 24 };
  expect(() => renderToString(<Typography {...{ style }}>Text</Typography>)).toThrow("Typography: inline fontSize");
  expect(() => renderToString(<Label {...{ style }}>Text</Label>)).toThrow("Label: inline fontSize");
});

test("dynamic inline spacing cannot bypass layout and surface contracts", () => {
  const style = { gap: 24 };
  expect(() => renderToString(<Stack {...{ style }} />)).toThrow("Stack: inline gap");
  expect(() => renderToString(<Inline {...{ style }} />)).toThrow("Inline: inline gap");
  expect(() => renderToString(<Grid {...{ style }} />)).toThrow("Grid: inline gap");
  expect(() => renderToString(<Surface style={{ paddingInline: 24 }} />)).toThrow("Surface: inline paddingInline");
});

test("inline foundation token redefinition cannot bypass the scope", () => {
  const style = { "--space-standard": "2rem" } as CSSProperties;
  expect(() => renderToString(<Stack style={style} />)).toThrow("Stack: inline --space-standard");
});

test("legitimate geometry and canonical semantic markers remain available", () => {
  const geometry = { height: 64 };
  const text = renderToString(
    <Typography {...{ "data-type": "metric", "data-weight": "strong" }} variant="caption" style={geometry}>
      8:00 AM
    </Typography>,
  );
  expect(text).toContain('style="height:64px"');
  expect(text).toContain('data-type="caption"');
  expect(text).not.toContain("data-weight");
  const label = renderToString(<Label {...{ "data-type": "metric", "data-weight": "strong" }}>Name</Label>);
  expect(label).toContain('data-type="label"');
  expect(label).not.toContain("data-weight");
  expect(renderToString(<Stack {...{ "data-gap": "none" }} gap="standard" style={{ maxWidth: 320 }} />)).toContain(
    'data-gap="standard"',
  );
  expect(renderToString(<Surface padding="compact" style={{ maxWidth: 320 }} />)).toContain('style="max-width:320px"');
});

test("computed class input uses the same foundation contract as source enforcement", () => {
  const className = ["min-w-0", "md:font-bold!"].join(" ");
  expect(() => renderToString(<Typography {...{ className }}>Text</Typography>)).toThrow("Typography: class");
  expect(() => renderToString(<Label className="[font-size:24px]">Text</Label>)).toThrow("Label: class");
  expect(() => renderToString(<Stack className="gap-[var(--space-standard)]" />)).toThrow("Stack: class");
  expect(() => renderToString(<Inline className="md:[column-gap:12px]" />)).toThrow("Inline: class");
  expect(() => renderToString(<Grid className="gap-4!" />)).toThrow("Grid: class");
  expect(() => renderToString(<Surface className="p-4" />)).toThrow("Surface: class");
  expect(() => renderToString(<Surface className="[--space-standard:24px]" />)).toThrow("Surface: class");
});

test("legitimate class composition is preserved without rewriting", () => {
  const text = renderToString(<Typography className="block truncate text-success tabular-nums">12</Typography>);
  expect(text).toContain("block truncate text-success tabular-nums");
  const stack = renderToString(<Stack className="min-w-0 max-w-lg col-span-full" />);
  expect(stack).toContain("min-w-0 max-w-lg col-span-full");
  const label = renderToString(<Label className="flex gap-2 p-4">Choice</Label>);
  expect(label).toContain("flex gap-2 p-4");
});

test("the page title role cannot be restyled by class or inline type", () => {
  expect(() => renderToString(<PageTitle className="text-xl">Title</PageTitle>)).toThrow("PageTitle: class text-xl");
  expect(() => renderToString(<PageTitle style={{ fontSize: 24 }}>Title</PageTitle>)).toThrow(
    "PageTitle: inline fontSize",
  );
  const placed = renderToString(
    <PageTitle className="sr-only" style={{ scrollMarginTop: 8 }}>
      Title
    </PageTitle>,
  );
  expect(placed).toContain("can-page-title sr-only");
  expect(placed).toContain("scroll-margin-top:8px");
});

test("product icon size comes only from the canonical icon-size tokens", () => {
  expect(() => renderToString(<ProductIcon name="back" className="size-8" />)).toThrow("ProductIcon: class size-8");
  expect(() => renderToString(<ProductIcon name="back" className="[--icon-size-standard:2rem]" />)).toThrow(
    "ProductIcon: class",
  );
  const icon = renderToString(
    <ProductIcon name="back" size="compact" className="text-muted-foreground hidden sm:block" />,
  );
  expect(icon).toContain("text-muted-foreground hidden sm:block");
});
