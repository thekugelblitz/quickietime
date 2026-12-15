import twitterText from 'twitter-text';
import type { Brief } from './config';

export const usesXCounting = (brief: Pick<Brief, 'tool' | 'channel'>) =>
  brief.tool === 'tweet-writer' || (brief.tool === 'social' && brief.channel === 'x');

// Same counter on the server and in editable results. General text counts
// Unicode code points, including spaces/newlines; X uses Twitter's v3 parser.
export function countCharacters(text: string, weighted = false): number {
  return weighted ? twitterText.parseTweet(text).weightedLength : Array.from(text).length;
}

export function fitsCharacterLimit(text: string, limit: number, weighted = false): boolean {
  if (!text.trim() || countCharacters(text, weighted) > limit) return false;
  return !weighted || !twitterText.hasInvalidCharacters(text);
}
