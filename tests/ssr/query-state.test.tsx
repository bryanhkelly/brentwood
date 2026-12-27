import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { QueryState } from "../../src/components/workspace/query-state";

const retained = { kind: "stale", detail: "Last confirmed result" } as const;

describe("retained QueryState presentation", () => {
  it("renders the retained notice and the empty result, not obsolete children", () => {
    const html = renderToStaticMarkup(
      <QueryState state={{ kind: "ready", isEmpty: true, retained }} empty={<p>Empty result</p>}>
        <p>Obsolete rows</p>
      </QueryState>,
    );
    expect(html).toContain("Last confirmed result");
    expect(html).toContain("Empty result");
    expect(html).not.toContain("Obsolete rows");
  });

  it("keeps authorized nonempty content with the retained notice", () => {
    const html = renderToStaticMarkup(
      <QueryState state={{ kind: "ready", retained }}>
        <p>Authorized rows</p>
      </QueryState>,
    );
    expect(html).toContain("Last confirmed result");
    expect(html).toContain("Authorized rows");
  });

  it("never displays previous content with an access denial", () => {
    const html = renderToStaticMarkup(
      <QueryState state={{ kind: "restricted", message: "Access denied" }}>
        <p>Authorized rows</p>
      </QueryState>,
    );
    expect(html).toContain("Access denied");
    expect(html).not.toContain("Authorized rows");
  });
});
