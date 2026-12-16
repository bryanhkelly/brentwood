import { renderToString } from "react-dom/server";
import { expect, test } from "vitest";
import { Modal } from "../../src/components/ui/modal";
import { Drawer } from "../../src/components/workspace/drawer";
import { SupplementalPanel } from "../../src/components/workspace/supplemental-panel";

const onClose = () => undefined;

test("Modal server-renders one named, described and structured native dialog", () => {
  const html = renderToString(
    <Modal
      open={false}
      keepMounted
      title="Review record"
      description="Check the details"
      onClose={onClose}
      footer={<button>Done</button>}
    >
      Record body
    </Modal>,
  );
  expect(html).toContain("<dialog");
  expect(html).toContain("aria-labelledby=");
  expect(html).toContain("aria-describedby=");
  expect(html).toContain("Review record");
  expect(html).toContain("Check the details");
  expect(html).toContain("Record body");
  expect(html).toContain("<footer");
  expect(html).not.toContain('aria-label="Review record"');
});

test("Drawer uses the same dialog anatomy without a legacy alias", () => {
  const html = renderToString(
    <Drawer open={false} keepMounted title="Edit record" description="Draft changes" onClose={onClose}>
      Edit body
    </Drawer>,
  );
  expect(html).toContain("<dialog");
  expect(html).toContain("Edit record");
  expect(html).toContain("Edit body");
  expect(html).not.toContain("ContextTray");
});

test("SupplementalPanel server-renders its labelled region and shared header", () => {
  const html = renderToString(
    <SupplementalPanel title="Help" description="Contextual guidance" onClose={onClose} actions={<button>Pin</button>}>
      Help body
    </SupplementalPanel>,
  );
  expect(html).toContain("<section");
  expect(html).toContain("aria-labelledby=");
  expect(html).toContain("Contextual guidance");
  expect(html).toContain("Help body");
  expect(html).toContain('aria-label="Close Help"');
});
