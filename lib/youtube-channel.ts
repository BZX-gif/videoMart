const YOUTUBE_HOSTS = new Set(['youtube.com', 'www.youtube.com', 'm.youtube.com']);
const MAX_STORED_YOUTUBE_URL_LENGTH = 500;

function databaseSafeYoutubeUrl(url: string): string | null {
  return url.length <= MAX_STORED_YOUTUBE_URL_LENGTH ? url : null;
}

const CHANNEL_PATH = /^\/(?:@[A-Za-z0-9._-]{1,100}|channel\/UC[A-Za-z0-9_-]{10,}|c\/[A-Za-z0-9._-]{1,100}|user\/[A-Za-z0-9._-]{1,100})\/?$/;

/**
 * Turn a YouTube channel name/handle or channel URL into a canonical HTTPS URL.
 * A display name with spaces becomes a YouTube search link; a single handle-like
 * value becomes the familiar /@handle URL.
 */
export function youtubeChannelUrl(value: string): string | null {
  const input = value.trim();
  if (!input) return null;

  const explicitUrl = /^[a-z][a-z0-9+.-]*:\/\//i.test(input);
  const youtubeDomain = /^(?:https?:\/\/)?(?:www\.)?(?:m\.)?youtube\.com(?:\/|$)/i.test(input);
  if (explicitUrl && !youtubeDomain) return null;
  if (youtubeDomain) {
    try {
      const url = new URL(/^https?:\/\//i.test(input) ? input : `https://${input}`);
      if (!YOUTUBE_HOSTS.has(url.hostname.toLowerCase()) || !CHANNEL_PATH.test(url.pathname)) return null;
      return databaseSafeYoutubeUrl(`https://www.youtube.com${url.pathname.replace(/\/$/, '')}`);
    } catch {
      return null;
    }
  }

  // A bare handle or @handle can be linked directly. Names containing spaces
  // (or other display-name punctuation) are discoverable via YouTube search.
  const handle = input.replace(/^@/, '');
  if (/^[A-Za-z0-9._-]{1,100}$/.test(handle)) {
    return databaseSafeYoutubeUrl(`https://www.youtube.com/@${encodeURIComponent(handle)}`);
  }
  return databaseSafeYoutubeUrl(`https://www.youtube.com/results?search_query=${encodeURIComponent(input)}`);
}
