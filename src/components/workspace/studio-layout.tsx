import type { ReactNode } from "react";
import { useBrentwood } from "../ui/full-context";
import { PaneWidthControl, type WorkspacePaneSize } from "./pane-width-control";
/** Shared editor geometry, not a builder engine. All slots are route-owned.
 * No nested main; narrow screens preserve reading and focus order. */
export function StudioLayout({
  navigation,
  canvas,
  inspector,
  toolbar,
  footer,
  paneSize = "standard",
  onPaneSizeChange,
  navigationLabel: navigationLabelProp,
  canvasLabel: canvasLabelProp,
  inspectorLabel: inspectorLabelProp,
}: {
  navigation: ReactNode;
  canvas: ReactNode;
  inspector?: ReactNode;
  toolbar?: ReactNode;
  footer?: ReactNode;
  paneSize?: WorkspacePaneSize;
  onPaneSizeChange?: (size: WorkspacePaneSize) => void;
  navigationLabel?: string;
  canvasLabel?: string;
  inspectorLabel?: string;
}) {
  const { strings } = useBrentwood();
  const inspectorLabel = inspectorLabelProp ?? strings.studio.inspector;
  const canvasLabel = canvasLabelProp ?? strings.studio.canvas;
  const navigationLabel = navigationLabelProp ?? strings.studio.sections;
  return (
    <div className="v7-studio min-w-0 space-y-4">
      {(toolbar || onPaneSizeChange) && (
        <div
          role="group"
          aria-label={strings.studio.actions}
          className="flex min-w-0 flex-wrap items-center gap-3 border border-border bg-card p-4"
        >
          {toolbar}
          {onPaneSizeChange && (
            <div className="v7-studio-pane-size">
              <PaneWidthControl label="Editor pane width" value={paneSize} onChange={onPaneSizeChange} />
            </div>
          )}
        </div>
      )}
      <div
        className="v7-studio-grid grid min-w-0 items-start gap-4"
        data-inspector={!!inspector}
        data-pane-size={paneSize}
      >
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
