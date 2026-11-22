import type { SlideElement } from "@Prezzy/shared";
import { SHAPE_TYPES } from "@/components/slide-canvas";
import { cn } from "@Prezzy/ui/lib/utils";
import { Palette, RectangleHorizontal, RotateCw, Square } from "lucide-react";
import { useEditorActions } from "@/lib/editor/editor-context";
import { PropSlider, SectionLabel, ShapeIcon } from "@/components/editor/editor-ui";
import { MirrorSection } from "@/components/editor/properties/mirror-section";

export function ShapeProperties({ el }: { el: SlideElement }) {
  const { updateProps, previewProps } = useEditorActions();

  return (
    <>
      <section>
        <SectionLabel icon={<Square className="size-3" />} label="Shape type" />
        <div className="grid grid-cols-4 gap-1">
          {SHAPE_TYPES.map((st) => {
            const active = (el.props?.shapeType ?? "rectangle") === st.id;
            return (
              <button key={st.id} onClick={() => updateProps({ id: el.id, props: { shapeType: st.id } })} title={st.label}
                className={cn(
                  "flex flex-col items-center gap-1 rounded-md px-1 py-2 text-2xs font-medium transition-colors",
                  active ? "bg-tint text-fg-strong ring-1 ring-line" : "bg-recessed text-fg-subtle hover:bg-tint hover:text-fg",
                )}
              >
                <ShapeIcon type={st.id} className="size-4" />
                {st.label}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <SectionLabel icon={<Palette className="size-3" />} label="Fill color" />
        <div className="flex items-center gap-2">
          <input type="color" value={el.props?.color ?? "#d4c4b0"} onChange={(e) => updateProps({ id: el.id, props: { color: e.target.value } })} className="size-8 cursor-pointer rounded-md border border-line bg-transparent p-0.5" />
          <input type="text" value={el.props?.color ?? ""} placeholder="surface" onChange={(e) => updateProps({ id: el.id, props: { color: e.target.value } })} className="h-8 flex-1 rounded-md border border-line bg-surface px-2 font-mono text-xs text-fg outline-none placeholder:text-fg-placeholder hover:border-fg-muted/70 focus:border-fg-subtle" />
        </div>
      </section>

      <PropSlider label="Border radius" icon={<RectangleHorizontal className="size-3" />} value={el.props?.borderRadius ?? 8} min={0} max={50} onChange={(v) => updateProps({ id: el.id, props: { borderRadius: v } })} onPreview={(v) => previewProps({ id: el.id, props: { borderRadius: v } })} />
      <PropSlider label="Opacity" icon={<span className="text-2xs font-semibold">%</span>} value={el.props?.opacity ?? 100} min={0} max={100} onChange={(v) => updateProps({ id: el.id, props: { opacity: v } })} onPreview={(v) => previewProps({ id: el.id, props: { opacity: v } })} />
      <PropSlider label="Rotation" icon={<RotateCw className="size-3" />} value={el.props?.rotation ?? 0} min={0} max={360} onChange={(v) => updateProps({ id: el.id, props: { rotation: v } })} onPreview={(v) => previewProps({ id: el.id, props: { rotation: v } })} />

      <MirrorSection el={el} />
    </>
  );
}
