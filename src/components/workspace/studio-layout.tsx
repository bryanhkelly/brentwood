import type { ReactNode } from "react";
/** Shared editor geometry, not a builder engine. All slots are route-owned.
 * No nested main; narrow screens preserve reading and focus order. */
export function StudioLayout({
  navigation,
  canvas,
  inspector,
  toolbar,
  footer,
  navigationLabel = "Editor sections",
  canvasLabel = "Editing canvas",
  inspectorLabel = "Properties and preview",
}: {
  navigation: ReactNode;
  canvas: ReactNode;
  inspector?: ReactNode;
  toolbar?: ReactNode;
  footer?: ReactNode;
  navigationLabel?: string;
  canvasLabel?: string;
  inspectorLabel?: string;
}) {
  return (
    <div className="v7-studio min-w-0 space-y-4">
      {toolbar && (
        <div
          role="group"
          aria-label="Editor actions"
          className="flex min-w-0 flex-wrap items-center gap-3 border border-border bg-card p-4"
        >
          {toolbar}
        </div>
      )}
      <div className="v7-studio-grid grid min-w-0 items-start gap-4" data-inspector={!!inspector}>
        <section aria-label={navigationLabel} className="min-w-0 border border-border bg-card p-4">
          {navigation}
        </section>
        <section aria-label={canvasLabel} className="min-w-0 border border-border bg-card p-4 sm:p-6">
          {canvas}
        </section>
        {inspector && (
          <aside aria-label={inspectorLabel} className="min-w-0 border border-border bg-card p-4">
            {inspector}
          </aside>
        )}
      </div>
      {footer && <div className="border-t border-border pt-4">{footer}</div>}
    </div>
  );
}
