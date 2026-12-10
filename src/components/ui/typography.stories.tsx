import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, within } from "storybook/test";
import { Stack, Surface, Typography, Panel, DashboardPanel, MetricCard, Label, Input } from "../../index";
const meta = { title: "01 Foundations/Typography and elevation", parameters: { layout: "padded" } } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;
export const TypeRoles: Story = {
  render: () => (
    <Stack gap="relaxed">
      <Typography as="h1" variant="page">
        Page title
      </Typography>
      <Typography as="h2" variant="record">
        Record title
      </Typography>
      <Typography as="h2" variant="section">
        Section heading
      </Typography>
      <Typography as="h3" variant="subheading">
        Subheading
      </Typography>
      <Typography as="p" variant="body">
        Operational body text.
      </Typography>
      <Typography as="p" weight="strong">
        Emphasized body text.
      </Typography>
      <Typography as="p" variant="reading">
        Reading content has a comfortable line height and an intentionally bounded measure.
      </Typography>
      <Typography as="p" variant="caption" tone="muted">
        Supporting information
      </Typography>
      <Typography as="div" weight="strong">
        Emphasized parent
        <Typography variant="caption" data-testid="nested-caption">
          Normal caption
        </Typography>
        <Typography variant="caption" weight="strong" data-testid="strong-caption">
          Emphasized caption
        </Typography>
      </Typography>
      <Typography variant="label">Semantic label</Typography>
      <Label htmlFor="typography-example">Native field label</Label>
      <Input id="typography-example" />
      <Typography variant="metric">12,480</Typography>
      <Typography as="h3" variant="section">
        A level-three heading with section presentation
      </Typography>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    const section = canvas.getByRole("heading", { level: 2, name: "Section heading" });
    const nested = canvas.getByRole("heading", { level: 3, name: /level-three/ });
    const a = view.getComputedStyle(section),
      b = view.getComputedStyle(nested);
    await expect(a.fontSize).toBe(b.fontSize);
    const page = view.getComputedStyle(canvas.getByRole("heading", { level: 1, name: "Page title" }));
    await expect(parseFloat(page.fontSize) / parseFloat(a.fontSize)).toBeGreaterThanOrEqual(1.4);
    await expect(a.fontFamily).toBe(b.fontFamily);
    await expect(view.getComputedStyle(canvas.getByText("12,480")).fontVariantNumeric).toContain("tabular-nums");
    const record = view.getComputedStyle(canvas.getByRole("heading", { level: 2, name: "Record title" }));
    await expect(record.fontFamily).toBe(page.fontFamily);
    const label = view.getComputedStyle(canvas.getByText("Semantic label"));
    const nativeLabel = view.getComputedStyle(canvas.getByText("Native field label"));
    for (const property of ["fontSize", "lineHeight", "fontFamily", "fontWeight"] as const) {
      await expect(nativeLabel[property]).toBe(label[property]);
    }
    await expect(canvas.getByRole("textbox", { name: "Native field label" })).toBeVisible();
    const body = view.getComputedStyle(canvas.getByText("Operational body text."));
    const strong = view.getComputedStyle(canvas.getByText("Emphasized body text."));
    await expect(strong.fontSize).toBe(body.fontSize);
    await expect(strong.lineHeight).toBe(body.lineHeight);
    await expect(Number(strong.fontWeight)).toBeGreaterThan(Number(body.fontWeight));
    const caption = view.getComputedStyle(canvas.getByText("Supporting information"));
    const nestedCaption = view.getComputedStyle(canvas.getByTestId("nested-caption"));
    const strongCaption = view.getComputedStyle(canvas.getByTestId("strong-caption"));
    await expect(nestedCaption.fontWeight).toBe(caption.fontWeight);
    await expect(Number(strongCaption.fontWeight)).toBeGreaterThan(Number(caption.fontWeight));
    await expect(strongCaption.fontSize).toBe(caption.fontSize);
    const reading = view.getComputedStyle(canvas.getByText(/Reading content/));
    await expect(parseFloat(reading.lineHeight) / parseFloat(reading.fontSize)).toBeCloseTo(1.65);
  },
};
export const SurfaceHierarchy: Story = {
  render: () => (
    <Stack gap="relaxed">
      <Panel title="Routine workspace panel">Flat by default.</Panel>
      <DashboardPanel title="Routine dashboard panel">
        <MetricCard label="Participants" value={24} />
      </DashboardPanel>
      <Surface tone="panel" padding="standard" className="v7-elevation-floating" data-testid="floating">
        Floating surface sample
      </Surface>
      <Surface tone="panel" padding="standard" className="v7-elevation-overlay" data-testid="overlay">
        Overlay surface sample
      </Surface>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement),
      view = canvasElement.ownerDocument.defaultView!;
    await expect(view.getComputedStyle(canvas.getByRole("region", { name: "Routine workspace panel" })).boxShadow).toBe(
      "none",
    );
    const panelTitle = canvas.getByRole("heading", { name: "Routine dashboard panel" });
    const workspaceTitle = canvas.getByRole("heading", { name: "Routine workspace panel" });
    await expect(panelTitle).toHaveAttribute("data-type", "subheading");
    await expect(view.getComputedStyle(panelTitle).fontFamily).toBe(view.getComputedStyle(workspaceTitle).fontFamily);
    await expect(view.getComputedStyle(canvas.getByTestId("floating")).boxShadow).not.toBe("none");
    await expect(view.getComputedStyle(canvas.getByTestId("overlay")).boxShadow).not.toBe(
      view.getComputedStyle(canvas.getByTestId("floating")).boxShadow,
    );
  },
};

/**
 * Right-to-left script, not mirrored English: Arabic and Hebrew text in every role, with embedded
 * Latin names and numbers, so bidi ordering, punctuation and fallback fonts are visible in review.
 */
export const RightToLeftScript: Story = {
  render: () => (
    <Stack gap="relaxed">
      <div dir="rtl" lang="ar" data-testid="arabic">
        <Stack>
          <Typography as="h1" variant="page">
            لوحة المتعلم
          </Typography>
          <Typography as="h2" variant="section">
            الواجبات القادمة
          </Typography>
          <Typography as="p" variant="body">
            سلّم واجب العلوم قبل يوم الخميس، ثم راجع ملاحظات المعلم في Brentwood.
          </Typography>
          <Typography as="p" variant="reading">
            يساعد القياس المحدود والسطر المريح على قراءة النصوص الطويلة دون إجهاد.
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            آخر تحديث: ١٢ ديسمبر ٢٠٢٦
          </Typography>
          <MetricCard label="نسبة الحضور" value="٩٤٪" />
          <Label htmlFor="rtl-ar-name">الاسم الكامل</Label>
          <Input id="rtl-ar-name" defaultValue="سارة أحمد" />
        </Stack>
      </div>
      <div dir="rtl" lang="he" data-testid="hebrew">
        <Stack>
          <Typography as="h2" variant="section">
            מערכת השעות השבועית
          </Typography>
          <Typography as="p" variant="body">
            השיעור בכיתה 4B מתחיל בשעה 08:30, והמפגש עם ההורים נקבע ליום שלישי.
          </Typography>
          <Typography as="p" variant="caption" tone="muted">
            3 מתוך 12 משימות הושלמו.
          </Typography>
        </Stack>
      </div>
    </Stack>
  ),
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    for (const id of ["arabic", "hebrew"]) {
      const region = canvas.getByTestId(id);
      await expect(getComputedStyle(region).direction).toBe("rtl");
      const heading = region.querySelector("h1, h2")!;
      // The heading's text starts at the inline start (the right edge) of its region, not mirrored LTR.
      const range = document.createRange();
      range.selectNodeContents(heading);
      const text = range.getBoundingClientRect();
      const box = region.getBoundingClientRect();
      await expect(Math.abs(text.right - box.right)).toBeLessThan(2);
      await expect(text.left).toBeGreaterThan(box.left + box.width / 3);
    }
    await expect(canvas.getByRole("textbox", { name: "الاسم الكامل" })).toHaveValue("سارة أحمد");
  },
};
