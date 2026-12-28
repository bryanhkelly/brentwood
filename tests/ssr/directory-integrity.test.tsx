import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { DirectoryTable } from "../../src/components/workspace/directory-table";
import { CursorPageControls } from "../../src/components/workspace/cursor-page-controls";
import { BrentwoodProvider } from "../../src/components/ui/provider";

describe("directory integrity", () => {
  it("preserves the identifying column and labels selected records outside the page", () => {
    const html = renderToStaticMarkup(
      <DirectoryTable
        label="Records"
        caption="Records"
        rows={[{ id: "a", name: "First person", count: 1 }]}
        rowKey={(row) => row.id}
        columns={[
          { id: "name", title: "Name", render: (row) => row.name },
          { id: "count", title: "Count", render: (row) => row.count },
        ]}
        visibleColumns={["count"]}
        selectedKeys={new Set(["a", "b"])}
        onSelectionChange={() => {}}
        bulkActions={[{ id: "edit", label: "Edit", onClick: () => {} }]}
      />,
    );
    expect(html).toContain("First person");
    expect(html).toContain('scope="row"');
    expect(html).toContain("2 selected across pages (1 on this page)");
  });
  it("uses provider-owned pagination labels", () => {
    const html = renderToStaticMarkup(
      <BrentwoodProvider strings={{ previous: "Anterior", next: "Siguiente", pagination: "Páginas" }}>
        <CursorPageControls paging={{ loading: true }} />
      </BrentwoodProvider>,
    );
    expect(html).toContain("Anterior");
    expect(html).toContain("Siguiente");
    expect(html).toContain('aria-label="Páginas"');
    expect(html).toContain('aria-busy="true"');
  });
});
