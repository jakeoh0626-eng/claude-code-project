import { getCollection, type CollectionEntry } from 'astro:content';
import { series } from '../../site.config.mjs';

export type Post = CollectionEntry<'posts'>;

const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
export const todayKST = () => kst.format(new Date());
export const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const dateKo = (d: Date) => `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`;

// 초안이 아니고 발행일이 된 글만 공개합니다.
export async function published(): Promise<Post[]> {
  const today = todayKST();
  const all = await getCollection('posts', (p) => !p.data.draft && ymd(p.data.pubDate) <= today);
  return all.sort(
    (a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || order(a) - order(b),
  );
}

const order = (p: Post) => series.findIndex((s) => s.id === p.data.category);
export const seriesOf = (id: string) => series.find((s) => s.id === id)!;

export function minutes(body = '') {
  const text = body.replace(/```[\s\S]*?```/g, '').replace(/[#>*`|\-\s]/g, '');
  return Math.max(1, Math.round(text.length / 500));
}
