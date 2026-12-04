import { parseEmbedUrl } from "@/lib/embed";
import { LinkElementMode } from "./link-element-mode";
import type { LinkFormCopy } from "./link-form";
import type { ElementModeProps } from "./types";

const EMBED_LINK_COPY: LinkFormCopy = {
  label: "Web page link",
  placeholder: "https://example.com",
  hint: "Loads live when you present",
  error: "Use a web link that starts with http or https",
};

const normalizeEmbedUrl = (input: string) => parseEmbedUrl(input)?.url ?? null;

export function EmbedMode({ el, props }: ElementModeProps) {
  return (
    <LinkElementMode
      el={el}
      props={props}
      title="Embed"
      linkLabel="Embed link"
      copy={EMBED_LINK_COPY}
      normalize={normalizeEmbedUrl}
    />
  );
}
