import { getCollection, type CollectionEntry } from 'astro:content';
import { seriesFor, type Lang } from './i18n';

export type Post = CollectionEntry<'posts'> | CollectionEntry<'postsEn'>;

const kst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' });
const enDate = new Intl.DateTimeFormat('en-GB', { timeZone: 'UTC', day: 'numeric', month: 'long', year: 'numeric' });
export const todayKST = () => kst.format(new Date());
export const ymd = (d: Date) => d.toISOString().slice(0, 10);
export const dateText = (lang: Lang, d: Date) =>
  lang === 'en' ? enDate.format(d) : `${d.getUTCFullYear()}. ${d.getUTCMonth() + 1}. ${d.getUTCDate()}.`;

// 초안까지 보려면 npm run dev, 또는 SHOW_DRAFTS=1 로 빌드합니다. 공개 빌드에는 쓰지 않습니다.
const showDrafts = import.meta.env.DEV || process.env.SHOW_DRAFTS === '1';

// 초안이 아니고 발행일이 된 글만 공개합니다.
export async function published(lang: Lang = 'ko'): Promise<Post[]> {
  const today = todayKST();
  const all = await getCollection(lang === 'en' ? 'postsEn' : 'posts', (p) => showDrafts || (!p.data.draft && ymd(p.data.pubDate) <= today));
  const order = (p: Post) => seriesFor(lang).findIndex((s) => s.id === p.data.category);
  return all.sort((a, b) => b.data.pubDate.getTime() - a.data.pubDate.getTime() || order(a) - order(b));
}

// 공개된 글이 있는 분류만 메뉴에 보입니다.
export async function openSeries(lang: Lang) {
  const posts = await published(lang);
  return seriesFor(lang).filter((s) => posts.some((p) => p.data.category === s.id));
}

// 공개된 영어 글이 하나라도 있어야 영어판과 언어 전환 버튼이 켜집니다.
export const enLive = async () => (await published('en')).length > 0;

export function minutes(lang: Lang, body = '') {
  const text = body.replace(/```[\s\S]*?```/g, '');
  const n = lang === 'en' ? text.split(/\s+/).length / 220 : text.replace(/[#>*`|\-\s]/g, '').length / 500;
  return Math.max(1, Math.round(n));
}
