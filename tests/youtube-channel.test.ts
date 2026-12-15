import { describe, expect, it } from 'vitest';
import { youtubeChannelUrl } from '../lib/youtube-channel';

describe('youtubeChannelUrl', () => {
  it('builds a channel URL from a handle or simple channel name', () => {
    expect(youtubeChannelUrl('@creator_7')).toBe('https://www.youtube.com/@creator_7');
    expect(youtubeChannelUrl('creator.7')).toBe('https://www.youtube.com/@creator.7');
  });

  it('turns a display name into a discoverable YouTube search URL', () => {
    expect(youtubeChannelUrl('My Gaming Channel')).toBe('https://www.youtube.com/results?search_query=My%20Gaming%20Channel');
  });

  it('accepts and canonicalizes supported YouTube channel links', () => {
    expect(youtubeChannelUrl('youtube.com/@creator?feature=shared')).toBe('https://www.youtube.com/@creator');
    expect(youtubeChannelUrl('https://m.youtube.com/channel/UCabcdefghij')).toBe('https://www.youtube.com/channel/UCabcdefghij');
  });

  it('rejects non-YouTube URLs, malformed YouTube links, and video URLs', () => {
    expect(youtubeChannelUrl('https://example.com/@creator')).toBeNull();
    expect(youtubeChannelUrl('youtube.com/watch?v=abc')).toBeNull();
    expect(youtubeChannelUrl('https://youtube.com.evil.test/@creator')).toBeNull();
  });

  it('never returns a URL that violates the seller_applications length constraint', () => {
    expect(youtubeChannelUrl('x'.repeat(500))).toBeNull();
    const url = youtubeChannelUrl('A reasonably short gaming creator name');
    expect(url).not.toBeNull();
    expect(url!.length).toBeLessThanOrEqual(500);
  });
});
