import { afterEach, describe, expect, it, vi } from "vitest";

import { downloadUrl, get, RateLimitError, watchUrl } from "./api";

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("media URL construction", () => {
  it("keeps the selected quality and episode when creating a download URL", () => {
    const url = new URL(
      downloadUrl("6019848828227152880", "a title/hindi", 2, 7, 720),
      "https://felixrdx.xyz",
    );

    expect(url.pathname).toBe("/api/public/mb/download/6019848828227152880");
    expect(url.searchParams.get("detail_path")).toBe("a title/hindi");
    expect(url.searchParams.get("se")).toBe("2");
    expect(url.searchParams.get("ep")).toBe("7");
    expect(url.searchParams.get("resolution")).toBe("720");
  });

  it("keeps playback on the watch route and honors the requested quality", () => {
    const url = new URL(watchUrl("123", "film", 0, 0, 480), "https://felixrdx.xyz");

    expect(url.pathname).toBe("/api/public/mb/watch/123");
    expect(url.searchParams.get("resolution")).toBe("480");
  });
});

describe("API rate-limit handling", () => {
  it("stops on 429 and preserves the Retry-After duration", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response("Too Many Requests", {
        status: 429,
        headers: { "retry-after": "60" },
      }),
    );
    vi.stubGlobal("fetch", fetchMock);

    await expect(get("/home")).rejects.toMatchObject({
      name: "RateLimitError",
      retryAfterSeconds: 60,
      message: "Too many requests. Please wait 60 seconds before trying again.",
    });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("uses a safe one-minute retry delay when the upstream omits Retry-After", () => {
    const error = new RateLimitError(null);

    expect(error.retryAfterSeconds).toBe(60);
  });
});
