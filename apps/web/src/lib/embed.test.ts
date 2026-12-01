import { describe, expect, it } from "vitest";
import { parseEmbedUrl } from "@/lib/embed";

describe("parseEmbedUrl", () => {
  it("keeps https links and reads the host without www", () => {
    expect(parseEmbedUrl("https://www.example.com/path?q=1#top")).toEqual({
      url: "https://www.example.com/path?q=1#top",
      host: "example.com",
    });
  });

  it("accepts plain http links", () => {
    expect(parseEmbedUrl("http://example.org")?.url).toBe("http://example.org/");
  });

  it.each([
    ["example.com/board", "https://example.com/board"],
    ["  docs.example.com  ", "https://docs.example.com/"],
    ["//cdn.example.com/x", "https://cdn.example.com/x"],
    ["example.com:8080/app", "https://example.com:8080/app"],
  ])("adds https to %s", (input, expected) => {
    expect(parseEmbedUrl(input)?.url).toBe(expected);
  });

  it.each([
    "",
    "   ",
    null,
    undefined,
    "javascript:alert(1)",
    "data:text/html,<p>hi</p>",
    "file:///etc/passwd",
    "ftp://example.com/file",
    "mailto:someone@example.com",
    "https://user:secret@example.com",
    "not a link",
    "https://",
    "notalink",
  ])("rejects %s", (input) => {
    expect(parseEmbedUrl(input)).toBeNull();
  });
});
