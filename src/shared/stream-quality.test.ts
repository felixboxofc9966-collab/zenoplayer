import { describe, expect, it } from "vitest";
import { mediaFileExtension, selectStreamForResolution, streamResolution } from "./stream-quality";

describe("stream quality selection", () => {
  const streams = [
    { resolutions: 1080, url: "https://cdn.example/1080.mp4" },
    { resolutions: 480, url: "https://cdn.example/480.mp4" },
  ];

  it("uses an exact requested resolution regardless of provider ordering", () => {
    expect(selectStreamForResolution(streams, 480)).toBe(streams[1]);
  });

  it("selects the highest resolution for Best regardless of provider ordering", () => {
    expect(selectStreamForResolution(streams, 0)).toBe(streams[0]);
  });

  it("chooses the nearest available resolution instead of the last array item", () => {
    expect(selectStreamForResolution(streams, 360)).toBe(streams[1]);
    expect(selectStreamForResolution(streams, 720)).toBe(streams[1]);
  });

  it("prefers not to exceed the requested resolution when two options are equally close", () => {
    const tie = [
      { resolutions: 960, url: "https://cdn.example/960.mp4" },
      { resolutions: 480, url: "https://cdn.example/480.mp4" },
    ];
    expect(selectStreamForResolution(tie, 720)).toBe(tie[1]);
  });

  it("ignores entries without a usable URL and handles unknown resolutions safely", () => {
    expect(selectStreamForResolution([{ resolutions: 1080, url: "" }, ...streams], 1080)).toBe(
      streams[0],
    );
    expect(streamResolution("HD 1080p")).toBe(1080);
    expect(streamResolution(undefined)).toBe(0);
    expect(
      selectStreamForResolution([{ resolutions: "unknown", url: "https://cdn.example/file" }], 720),
    ).toEqual({
      resolutions: "unknown",
      url: "https://cdn.example/file",
    });
    expect(selectStreamForResolution([{ resolutions: 720, url: "" }], 720)).toBeNull();
  });
});

describe("download file extension", () => {
  it("uses the upstream media MIME type", () => {
    expect(mediaFileExtension("video/mp4; codecs=avc1", "https://cdn.example/file")).toBe("mp4");
    expect(mediaFileExtension("application/vnd.apple.mpegurl", "https://cdn.example/file")).toBe(
      "m3u8",
    );
  });

  it("falls back to the source URL extension", () => {
    expect(
      mediaFileExtension("application/octet-stream", "https://cdn.example/movie.webm?token=x"),
    ).toBe("webm");
  });
});
