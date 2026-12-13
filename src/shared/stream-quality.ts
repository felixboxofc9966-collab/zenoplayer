export type StreamLike = {
  url?: unknown;
  resolutions?: unknown;
  format?: unknown;
};

type ScoredStream<T> = {
  stream: T;
  resolution: number;
  index: number;
};

const FILE_EXTENSIONS = new Set(["mp4", "m4v", "mkv", "mov", "webm", "m3u8", "ts", "mp3"]);
const MIME_EXTENSIONS: Record<string, string> = {
  "video/mp4": "mp4",
  "application/mp4": "mp4",
  "video/webm": "webm",
  "video/x-matroska": "mkv",
  "video/quicktime": "mov",
  "video/mp2t": "ts",
  "application/vnd.apple.mpegurl": "m3u8",
  "application/x-mpegurl": "m3u8",
  "audio/mpegurl": "m3u8",
  "audio/mpeg": "mp3",
};

export function streamResolution(value: unknown): number {
  const text = String(value ?? "").trim();
  const parsed = Number.parseInt(text, 10);
  const fallback = text.match(/\d{3,4}/g)?.at(-1);
  const resolution = Number.isFinite(parsed) ? parsed : Number(fallback ?? 0);
  return Number.isSafeInteger(resolution) && resolution > 0 ? resolution : 0;
}

/** Picks the exact requested resolution, otherwise the nearest available one. Ties prefer a stream at or below the request. */
export function selectStreamForResolution<T extends StreamLike>(
  streams: readonly T[],
  requestedResolution: unknown,
): T | null {
  const valid: ScoredStream<T>[] = streams.flatMap((stream, index) => {
    if (typeof stream.url !== "string" || !stream.url.trim()) return [];
    return [{ stream, resolution: streamResolution(stream.resolutions), index }];
  });
  if (!valid.length) return null;

  const available = valid.filter((entry) => entry.resolution > 0);
  if (!available.length) return valid[0]?.stream ?? null;

  const requested = streamResolution(requestedResolution);
  if (!requested) {
    return (
      [...available].sort((a, b) => b.resolution - a.resolution || a.index - b.index)[0]?.stream ??
      null
    );
  }

  const exact = available.find((entry) => entry.resolution === requested);
  if (exact) return exact.stream;

  return (
    [...available].sort((a, b) => {
      const distance = Math.abs(a.resolution - requested) - Math.abs(b.resolution - requested);
      if (distance) return distance;
      const aAbove = a.resolution > requested ? 1 : 0;
      const bAbove = b.resolution > requested ? 1 : 0;
      return aAbove - bAbove || a.index - b.index;
    })[0]?.stream ?? null
  );
}

export function mediaFileExtension(
  contentType: string | null | undefined,
  mediaUrl: string,
  format?: unknown,
): string {
  const mime =
    String(contentType ?? "")
      .split(";", 1)[0]
      ?.trim()
      .toLowerCase() ?? "";
  const mimeExtension = MIME_EXTENSIONS[mime];
  if (mimeExtension) return mimeExtension;

  const formatExtension = String(format ?? "")
    .trim()
    .toLowerCase()
    .replace(/^\./, "");
  if (FILE_EXTENSIONS.has(formatExtension)) return formatExtension;

  try {
    const path = new URL(mediaUrl).pathname;
    const pathExtension = path.match(/\.([a-z0-9]{2,5})$/i)?.[1]?.toLowerCase();
    if (pathExtension && FILE_EXTENSIONS.has(pathExtension)) return pathExtension;
  } catch {
    // Use the common media extension when the source URL is malformed or extensionless.
  }
  return "mp4";
}
