export interface YouTubeLinkInfo {
  videoId: string;
  watchUrl: string;
  thumbnailUrl: string;
}

/**
 * Extracts a YouTube video ID from standard watch, youtu.be, shorts, or embed URLs.
 */
export function parseYouTubeUrl(rawUrl: string | null | undefined): YouTubeLinkInfo | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  const patterns = [
    /(?:youtube\.com\/watch\?.*?v=)([a-zA-Z0-9_-]{11})/i,
    /(?:youtu\.be\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/shorts\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/embed\/)([a-zA-Z0-9_-]{11})/i,
    /(?:youtube\.com\/live\/)([a-zA-Z0-9_-]{11})/i,
  ];
  for (const pattern of patterns) {
    const match = trimmed.match(pattern);
    if (match?.[1]) {
      const videoId = match[1];
      return {
        videoId,
        watchUrl: `https://www.youtube.com/watch?v=${videoId}`,
        thumbnailUrl: `https://img.youtube.com/vi/${videoId}/hqdefault.jpg`,
      };
    }
  }
  return null;
}

export function isHttpUrl(rawUrl: string | null | undefined): boolean {
  if (!rawUrl) return false;
  return /^https?:\/\/.+/i.test(rawUrl.trim());
}
