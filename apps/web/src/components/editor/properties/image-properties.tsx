import type { SlideElement } from "@Prezzy/shared";
import { Button } from "@Prezzy/ui/components/button";
import { cn } from "@Prezzy/ui/lib/utils";
import {
  Image, ImagePlus, Link, Maximize, RectangleHorizontal, RotateCw, Upload, X,
} from "lucide-react";
import { useEditorActions, useEditorCtxState } from "@/lib/editor/editor-context";
import { PropSlider, SectionLabel } from "@/components/editor/editor-ui";
import { MirrorSection } from "@/components/editor/properties/mirror-section";

export function ImageProperties({ el }: { el: SlideElement }) {
  const { updateProps, previewProps, updateImageSrc, triggerImageUpload, showImageUrlDialog, handleImageUpload } = useEditorActions();
  const { uploadingImageId } = useEditorCtxState();

  return (
    <>
      <section>
        <SectionLabel icon={<Image className="size-3" />} label="Image source" />
        {el.props?.src ? (
          <div className="space-y-2">
            <div className="relative aspect-video w-full overflow-hidden rounded-md border border-hairline bg-recessed">
              <img src={el.props.src} alt="" className="h-full w-full object-contain" />
            </div>
            <div className="flex gap-1.5">
              <Button variant="secondary" size="xs" onClick={() => triggerImageUpload(el.id)} className="flex-1">
                <Upload className="size-3" /> Replace
              </Button>
              <Button variant="secondary" size="xs" onClick={() => showImageUrlDialog(el.id, el.props?.src ?? "")} className="flex-1">
                <Link className="size-3" /> URL
              </Button>
              <Button variant="secondary" size="icon-xs" aria-label="Remove image" onClick={() => updateImageSrc({ id: el.id, src: "" })} className="text-danger-fg hover:bg-danger-tint">
                <X className="size-3" />
              </Button>
            </div>
          </div>
        ) : (
          <div
            className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-line bg-recessed px-4 py-6 transition-colors hover:border-fg-muted hover:bg-tint"
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => { e.preventDefault(); const file = e.dataTransfer.files?.[0]; if (file) handleImageUpload(file, el.id); }}
          >
            {uploadingImageId === el.id ? (
              <>
                <div className="size-6 animate-spin rounded-full border-2 border-line border-t-fg-strong" />
                <span className="text-xs text-fg-subtle">Uploading...</span>
              </>
            ) : (
              <>
                <ImagePlus className="size-8 text-fg-muted" />
                <div className="flex flex-col items-center gap-1">
                  <Button variant="primary" size="xs" onClick={() => triggerImageUpload(el.id)}>
                    <Upload className="size-3" /> Upload image
                  </Button>
                  <button onClick={() => showImageUrlDialog(el.id)} className="text-xs text-fg-subtle transition-colors hover:text-fg">
                    or paste a URL
                  </button>
                </div>
                <span className="text-2xs text-fg-muted">or drag and drop</span>
              </>
            )}
          </div>
        )}
      </section>

      <section>
        <SectionLabel icon={<Maximize className="size-3" />} label="Fit mode" />
        <div className="grid grid-cols-3 gap-1">
          {(["cover", "contain", "fill"] as const).map((fit) => (
            <button
              key={fit}
              onClick={() => updateProps({ id: el.id, props: { objectFit: fit } })}
              className={cn(
                "flex flex-col items-center gap-1 rounded-md px-2 py-2 text-2xs font-medium capitalize transition-colors",
                (el.props?.objectFit ?? "cover") === fit
                  ? "bg-tint text-fg-strong ring-1 ring-line"
                  : "bg-recessed text-fg-subtle hover:bg-tint hover:text-fg",
              )}
            >
              {fit === "cover" && <div className="flex size-6 items-center justify-center rounded border border-current"><div className="size-5 rounded-sm bg-current opacity-20" /></div>}
              {fit === "contain" && <div className="flex size-6 items-center justify-center rounded border border-current"><div className="h-3 w-5 rounded-sm bg-current opacity-20" /></div>}
              {fit === "fill" && <div className="flex size-6 items-center justify-center rounded border border-current"><div className="h-6 w-6 rounded bg-current opacity-20" /></div>}
              {{ cover: "Cover", contain: "Contain", fill: "Stretch" }[fit]}
            </button>
          ))}
        </div>
      </section>

      <PropSlider label="Border radius" icon={<RectangleHorizontal className="size-3" />} value={el.props?.borderRadius ?? 8} min={0} max={50} onChange={(v) => updateProps({ id: el.id, props: { borderRadius: v } })} onPreview={(v) => previewProps({ id: el.id, props: { borderRadius: v } })} />
      <PropSlider label="Opacity" icon={<span className="text-2xs font-semibold">%</span>} value={el.props?.opacity ?? 100} min={0} max={100} onChange={(v) => updateProps({ id: el.id, props: { opacity: v } })} onPreview={(v) => previewProps({ id: el.id, props: { opacity: v } })} />
      <PropSlider label="Rotation" icon={<RotateCw className="size-3" />} value={el.props?.rotation ?? 0} min={0} max={360} onChange={(v) => updateProps({ id: el.id, props: { rotation: v } })} onPreview={(v) => previewProps({ id: el.id, props: { rotation: v } })} />

      <MirrorSection el={el} />
    </>
  );
}
