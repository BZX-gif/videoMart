import { describe,it,expect } from 'vitest';
import { youtubeVideoId } from '../lib/youtube';
describe('YouTube preview URL validation',()=>{
 it('accepts supported video URL formats',()=>{for(const url of ['https://www.youtube.com/watch?v=abcDEF123_-','https://youtu.be/abcDEF123_-','https://youtube.com/shorts/abcDEF123_-'])expect(youtubeVideoId(url)).toBe('abcDEF123_-')});
 it('rejects spoofed hosts, non-HTTPS and invalid IDs',()=>{for(const url of ['https://youtube.com.evil.test/watch?v=abcDEF123_-','http://youtu.be/abcDEF123_-','https://youtu.be/short','https://evil.test/watch?v=abcDEF123_-'])expect(youtubeVideoId(url)).toBeNull()});
});
