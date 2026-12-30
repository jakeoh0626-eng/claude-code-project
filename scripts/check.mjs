// 발행 전 검사. 오류가 하나라도 있으면 빌드를 멈춥니다.
//   npm run check          글 검사
//   npm run check:launch   글 검사 + 공개 전 필수 설정 검사
import fs from 'node:fs';
import path from 'node:path';
import YAML from 'yaml';
import { site, series } from '../site.config.mjs';

const dir = 'src/content/posts';
const launch = process.argv.includes('--launch');
const errors = [], warns = [], posts = [];
const today = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());

for (const f of fs.readdirSync(dir).filter((x) => x.endsWith('.md'))) {
  const err = (m) => errors.push(`${f}: ${m}`), warn = (m) => warns.push(`${f}: ${m}`);
  const m = fs.readFileSync(path.join(dir, f), 'utf8').match(/^---\n([\s\S]*?)\n---\n([\s\S]*)$/);
  if (!m) { err('머리말(---)이 없습니다'); continue; }
  let d; try { d = YAML.parse(m[1]); } catch (e) { err(`머리말 문법 오류: ${e.message}`); continue; }
  const body = m[2], prose = body.replace(/```[\s\S]*?```/g, ''), id = f.replace(/\.md$/, '');
  const date = d.pubDate instanceof Date ? d.pubDate.toISOString().slice(0, 10) : String(d.pubDate ?? '');
  posts.push({ id, title: d.title, date, draft: d.draft !== false });

  if (!/^[a-z0-9-]+$/.test(id)) err('파일 이름은 영문 소문자, 숫자, 하이픈만 씁니다');
  for (const k of ['title', 'description', 'category', 'pubDate']) if (!d[k]) err(`${k}가 비어 있습니다`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) err('pubDate는 2027-01-05 형식으로 씁니다');
  if (!series.some((s) => s.id === d.category)) err(`없는 분류입니다: ${d.category}`);
  if (typeof d.draft !== 'boolean') err('draft를 true나 false로 적어 주세요');
  if ((d.title ?? '').length > 60) warn(`제목이 ${d.title.length}자입니다. 60자 이하가 좋습니다`);
  const dl = (d.description ?? '').length;
  if (dl < 50 || dl > 160) warn(`설명이 ${dl}자입니다. 50~160자가 좋습니다`);
  if (!(d.summary?.length >= 2)) err("summary('먼저 결론')를 두 줄 이상 적어 주세요");
  if (!d.checked) err('checked에 무엇을 어떻게 확인했는지 적어 주세요');
  if (d.category === 'tools' && !d.sources?.length) err('도구 비교 글에는 공식 출처가 필요합니다');
  if (body.replace(/\s/g, '').length < 1000) err('본문이 너무 짧습니다(공백 제외 1,000자 이상)');
  if ((body.match(/^## /gm) ?? []).length < 3) err('소제목(##)이 3개 이상 필요합니다');
  if (/^# /m.test(prose)) err('본문에는 # 제목을 쓰지 않습니다');
  if (/TODO|TBD|lorem|\[메모/i.test(body)) err('마무리하지 않은 표시가 남아 있습니다');
  if (/01[016789][- .]?(?!0000)\d{3,4}[- .]?\d{4}/.test(body)) err('실제 전화번호처럼 보이는 숫자가 있습니다');
  if (/\d{6}-[1-4]\d{6}/.test(body)) err('주민등록번호처럼 보이는 숫자가 있습니다');
  if (/제가 (직접 )?(써 ?보|사용해 ?보|해 ?보)/.test(prose)) warn('직접 해 봤다는 문장이 있습니다. 운영자가 실제로 한 일인지 확인하세요');
  for (const [, url] of body.matchAll(/\]\((\/[^)#]*)/g)) {
    const post = url.match(/^\/posts\/([^/]+)\/$/);
    if (post ? !fs.existsSync(path.join(dir, `${post[1]}.md`)) : url.startsWith('/files/') && !fs.existsSync(`public${url}`)) err(`깨진 내부 링크: ${url}`);
  }
}
const seen = new Map();
for (const p of posts) {
  const k = (p.title ?? '').replace(/\s/g, '');
  if (seen.has(k)) errors.push(`${p.id}: ${seen.get(k)}와 제목이 같습니다`);
  seen.set(k, p.id);
}
if (launch) {
  if (site.url.includes('example.com')) errors.push('site.config.mjs: url에 도메인을 넣어 주세요');
  if (!site.contactEmail) errors.push('site.config.mjs: contactEmail을 넣어 주세요');
  if (!site.googleVerification) warns.push('site.config.mjs: 구글 서치콘솔 확인 코드가 없습니다');
  if (!site.naverVerification) warns.push('site.config.mjs: 네이버 서치어드바이저 확인 코드가 없습니다');
}
if (site.adsense.client && !/^ca-pub-\d{16}$/.test(site.adsense.client)) errors.push('site.config.mjs: adsense.client는 ca-pub-와 숫자 16자리입니다');

const live = posts.filter((p) => !p.draft && p.date <= today).length;
const queued = posts.filter((p) => !p.draft && p.date > today);
const drafts = posts.filter((p) => p.draft);
console.log(`공개 ${live}편, 예약 ${queued.length}편, 승인 대기 ${drafts.length}편 (기준일 ${today})`);
for (const p of queued) console.log(`  예약 ${p.date} ${p.title}`);
for (const p of drafts) console.log(`  대기 ${p.date} ${p.title}`);
for (const w of warns) console.log(`주의  ${w}`);
for (const e of errors) console.error(`오류  ${e}`);
if (errors.length) process.exit(1);
console.log('검사 통과');
