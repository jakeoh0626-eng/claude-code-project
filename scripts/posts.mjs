// 글 파일을 읽는 공통 함수. 검사기와 사이트맵 설정이 함께 씁니다.
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { series, seriesEn } from '../site.config.mjs';

export const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
export const books = {
  ko: { dir: 'src/content/posts', series, root: '' },
  en: { dir: 'src/content/posts-en', series: seriesEn, root: '/en' },
};

export function load(lang) {
  const { dir } = books[lang];
  if (!fs.existsSync(dir)) return [];
  return fs.readdirSync(dir).filter((f) => f.endsWith('.md')).map((file) => {
    const m = fs.readFileSync(path.join(dir, file), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
    if (!m) return { lang, file, id: file.replace(/\.md$/, ''), error: '머리말(---)이 없습니다' };
    let data;
    try { data = YAML.parse(m[1]); } catch (e) { return { lang, file, id: file.replace(/\.md$/, ''), error: `머리말 문법 오류: ${e.message}` }; }
    const date = data.pubDate instanceof Date ? data.pubDate.toISOString().slice(0, 10) : String(data.pubDate ?? '');
    return { lang, file, id: file.replace(/\.md$/, ''), data, body: m[2], date, live: data.draft === false && date <= today };
  });
}

const show = process.env.SHOW_DRAFTS === '1';
const live = (lang) => load(lang).filter((p) => p.live || (show && !p.error));

// 사이트맵에 넣을 주소인지: 비어 있는 분류와, 아직 켜지지 않은 영어판은 뺍니다.
export function inSitemap(url) {
  const p = new URL(url).pathname;
  if (p.includes('/404')) return false;
  const lang = p.startsWith('/en/') ? 'en' : 'ko';
  const posts = live(lang);
  if (lang === 'en' && !posts.length) return false;
  const cat = p.match(/\/category\/([^/]+)\/$/);
  return !cat || posts.some((x) => x.data.category === cat[1]);
}
