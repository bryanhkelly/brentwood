import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { ContentTabs } from "../../src/components/workspace/content-tabs";

function render(selected: string) {
  return renderToString(
    <ContentTabs
      label="Record tabs"
      selected={selected}
      onChange={() => undefined}
      tabs={[
        { id: "overview", label: "Overview", content: <p>Overview content</p> },
        { id: "review", label: "Review", deferUntilSelected: true, content: <p>Expensive review content</p> },
        { id: "notes", label: "Notes", content: <p>Eager notes content</p> },
      ]}
    />,
  );
}

test("deferred hidden panels retain accessible targets without mounting their content", () => {
  const html = render("overview");
  expect(html).toContain("Overview content");
  expect(html).toContain("Eager notes content");
  expect(html).not.toContain("Expensive review content");
  expect(html.match(/role="tabpanel"/g)).toHaveLength(3);
  expect(html.match(/aria-controls=/g)).toHaveLength(3);
});

test("a directly selected deferred panel renders on the server", () => {
  expect(render("review")).toContain("Expensive review content");
});
