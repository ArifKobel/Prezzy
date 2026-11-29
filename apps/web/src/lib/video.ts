export type VideoProvider = "youtube" | "vimeo";

export interface ParsedVideo {
  provider: VideoProvider;
  id: string;
  embedUrl: string;
  thumbnailUrl: string | null;
}

const YOUTUBE_ID = /^[A-Za-z0-9_-]{11}$/;
const VIMEO_ID = /^\d{6,12}$/;
const YOUTUBE_HOSTS = new Set(["youtube.com", "m.youtube.com", "music.youtube.com", "youtube-nocookie.com"]);
const VIMEO_HOSTS = new Set(["vimeo.com", "player.vimeo.com"]);
const YOUTUBE_PATH_PREFIXES = new Set(["embed", "shorts", "live", "v"]);

function toUrl(input: string): URL | null {
  const trimmed = input.trim();
  if (!trimmed) return null;
  try {
    return new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`);
  } catch {
    return null;
  }
}

function startSeconds(raw: string | null): number | null {
  if (!raw) return null;
  if (/^\d+$/.test(raw)) return Number(raw) || null;
  const match = /^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/.exec(raw);
  if (!match) return null;
  const total = Number(match[1] ?? 0) * 3600 + Number(match[2] ?? 0) * 60 + Number(match[3] ?? 0);
  return total > 0 ? total : null;
}

function youtubeId(url: URL, host: string): string | null {
  const segments = url.pathname.split("/").filter(Boolean);
  if (host === "youtu.be") return segments[0] ?? null;
  if (!YOUTUBE_HOSTS.has(host)) return null;
  if (segments[0] === "watch") return url.searchParams.get("v");
  if (segments[0] && YOUTUBE_PATH_PREFIXES.has(segments[0])) return segments[1] ?? null;
  return null;
}

function parseYoutube(url: URL, host: string): ParsedVideo | null {
  const id = youtubeId(url, host);
  if (!id || !YOUTUBE_ID.test(id)) return null;
  const start = startSeconds(url.searchParams.get("t") ?? url.searchParams.get("start"));
  const query = new URLSearchParams({ rel: "0" });
  if (start) query.set("start", String(start));
  return {
    provider: "youtube",
    id,
    embedUrl: `https://www.youtube-nocookie.com/embed/${id}?${query.toString()}`,
    thumbnailUrl: `https://i.ytimg.com/vi/${id}/hqdefault.jpg`,
  };
}

function parseVimeo(url: URL, host: string): ParsedVideo | null {
  if (!VIMEO_HOSTS.has(host)) return null;
  const segments = url.pathname.split("/").filter(Boolean);
  const index =
    host === "player.vimeo.com"
      ? segments[0] === "video"
        ? 1
        : -1
      : segments.findIndex((segment) => VIMEO_ID.test(segment));
  const id = index >= 0 ? segments[index] : undefined;
  if (!id || !VIMEO_ID.test(id)) return null;
  const next = segments[index + 1];
  const hash = url.searchParams.get("h") ?? (next && /^[0-9a-f]{6,}$/i.test(next) ? next : null);
  const query = hash ? `?h=${encodeURIComponent(hash)}` : "";
  return {
    provider: "vimeo",
    id,
    embedUrl: `https://player.vimeo.com/video/${id}${query}`,
    thumbnailUrl: null,
  };
}

export function parseVideoUrl(input: string | null | undefined): ParsedVideo | null {
  if (!input) return null;
  const url = toUrl(input);
  if (!url || (url.protocol !== "https:" && url.protocol !== "http:")) return null;
  const host = url.hostname.toLowerCase().replace(/^www\./, "");
  return parseYoutube(url, host) ?? parseVimeo(url, host);
}
