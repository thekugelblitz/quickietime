import { fitsCharacterLimit } from './character-count';

export function validThread(text: string, count: number): boolean {
  const posts = text.split(/\r?\n/u).filter(p=>p.trim());
  return Number.isInteger(count) && count >= 3 && count <= 5 && posts.length === count &&
    posts.every((post,index) => {
      const prefix = `${index + 1}/${count} `;
      return post.startsWith(prefix) && Boolean(post.slice(prefix.length).trim()) && fitsCharacterLimit(post,280,true);
    });
}
