export interface ParsedEmbed {
  url: string;
  host: string;
}

const SCHEME = /^[a-z][a-z0-9+.-]*:/i;
const HOST_PORT = /^[^\s/:?#]+:\d+(?:[/?#]|$)/;

export function parseEmbedUrl(input: string | null | undefined): ParsedEmbed | null {
  const trimmed = input?.trim() ?? "";
  if (!trimmed || /\s/.test(trimmed)) return null;
  const candidate = trimmed.startsWith("//")
    ? `https:${trimmed}`
    : SCHEME.test(trimmed) && !HOST_PORT.test(trimmed)
      ? trimmed
      : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(candidate);
  } catch {
    return null;
  }
  if (url.protocol !== "https:" && url.protocol !== "http:") return null;
  if (url.username || url.password) return null;
  const host = url.hostname.toLowerCase();
  if (!host || (!host.includes(".") && host !== "localhost" && !host.startsWith("["))) return null;
  return { url: url.href, host: host.replace(/^www\./, "") };
}
