import { renderToString } from "react-dom/server";
import { describe, expect, it } from "vitest";
import { FileUploader } from "../../src/components/workspace/file-uploader";
import { DeferredContent } from "../../src/components/workspace/deferred-feature-boundary";

describe("content that loads on demand", () => {
  it("renders an announced loading message on the server", () => {
    const html = renderToString(<FileUploader label="Evidence" items={[]} onSelectFiles={() => {}} />);
    expect(html).toContain('aria-busy="true"');
    expect(html).toContain('aria-live="polite"');
    expect(html).toContain("Loading");
  });

  it("renders at once after its first load", async () => {
    const Panel = ({ label }: { label: string }) => <p>{label}</p>;
    let finished = Promise.resolve({ default: Panel });
    const load = () => (finished = Promise.resolve({ default: Panel }));
    const panel = <DeferredContent load={load} props={{ label: "Ready" }} />;
    expect(renderToString(panel)).toContain("Loading");
    await finished;
    await Promise.resolve();
    expect(renderToString(panel)).toContain("<p>Ready</p>");
  });
});
