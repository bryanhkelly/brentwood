import type { CSSProperties } from "react";
import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Typography } from "../../src/components/ui/typography";
import { Label } from "../../src/components/ui/label";
import { Stack, Inline, Grid, Surface } from "../../src/components/ui/layout";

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
