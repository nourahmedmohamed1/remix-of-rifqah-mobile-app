export interface TelegramLinkInfo {
  isTelegram: boolean;
  channelName: string | null;
  postId: string | null;
  normalizedUrl: string;
  embedUrl: string | null;
  displayLabel: string;
}

export function parseTelegramUrl(rawUrl: string | null | undefined): TelegramLinkInfo | null {
  if (!rawUrl || !rawUrl.trim()) return null;
  const trimmed = rawUrl.trim();
  const match = trimmed.match(/^(?:https?:\/\/)?(?:www\.)?(?:t\.me|telegram\.me)\/(?:s\/)?([a-zA-Z0-9_]+)(?:\/(\d+))?/i);
  if (!match) {
    return {
      isTelegram: false,
      channelName: null,
      postId: null,
      normalizedUrl: trimmed,
      embedUrl: null,
      displayLabel: "رابط خارجي",
    };
  }
  const channelName = match[1];
  const postId = match[2] ?? null;
  const normalizedUrl = postId ? `https://t.me/${channelName}/${postId}` : `https://t.me/${channelName}`;
  const embedUrl = postId ? `https://t.me/${channelName}/${postId}?embed=1` : null;
  return {
    isTelegram: true,
    channelName,
    postId,
    normalizedUrl,
    embedUrl,
    displayLabel: postId ? `@${channelName} • #${postId}` : `@${channelName}`,
  };
}

/**
 * Generates deterministic pseudo-waveform bar heights (0.2..1.0) so each lesson's
 * in-app Telegram audio player card looks distinct and tactile.
 */
export function buildWaveformBars(seedText: string, count = 28): number[] {
  let seed = 2166136261;
  for (let i = 0; i < seedText.length; i++) {
    seed ^= seedText.charCodeAt(i);
    seed = Math.imul(seed, 16777619) >>> 0;
  }
  const bars: number[] = [];
  for (let i = 0; i < count; i++) {
    seed ^= seed << 13;
    seed ^= seed >>> 17;
    seed ^= seed << 5;
    const normalized = ((seed >>> 0) % 100) / 100;
    const arch = Math.sin((i / Math.max(1, count - 1)) * Math.PI);
    bars.push(Math.max(0.22, Math.min(1, 0.25 + normalized * 0.55 + arch * 0.22)));
  }
  return bars;
}
