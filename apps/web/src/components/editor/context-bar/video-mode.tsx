import { parseVideoUrl } from "@/lib/video";
import { LinkElementMode } from "./link-element-mode";
import type { LinkFormCopy } from "./link-form";
import type { ElementModeProps } from "./types";

const VIDEO_LINK_COPY: LinkFormCopy = {
  label: "YouTube or Vimeo link",
  placeholder: "https://youtube.com/watch?v=...",
  hint: "Plays when you present",
  error: "Only YouTube and Vimeo links work",
};

const normalizeVideoUrl = (input: string) => (parseVideoUrl(input) ? input : null);

export function VideoMode({ el, props }: ElementModeProps) {
  return (
    <LinkElementMode
      el={el}
      props={props}
      title="Video"
      linkLabel="Video link"
      copy={VIDEO_LINK_COPY}
      normalize={normalizeVideoUrl}
    />
  );
}
