import type { ElementProps } from "@Prezzy/shared";
import { useEffect, useState } from "react";

export interface LiveRotation {
  id: string;
  rotation: number;
}

export interface LivePropsPreview {
  id: string;
  props: ElementProps;
}

export function useLiveOverrides(resetKey: unknown) {
  const [liveRotation, setLiveRotation] = useState<LiveRotation | null>(null);
  const [livePropsPreview, setLivePropsPreview] = useState<LivePropsPreview | null>(null);

  useEffect(() => {
    setLiveRotation((prev) => (prev ? null : prev));
    setLivePropsPreview((prev) => (prev ? null : prev));
  }, [resetKey]);

  return { liveRotation, setLiveRotation, livePropsPreview, setLivePropsPreview };
}
