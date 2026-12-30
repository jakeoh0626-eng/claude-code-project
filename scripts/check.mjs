// 발행 전 검사. 오류가 하나라도 있으면 빌드를 멈춥니다.
//   npm run check          글 검사
//   npm run check:launch   글 검사 + 공개 전 필수 설정 검사
import fs from 'node:fs';
import { site } from '../site.config.mjs';
import { books, load, today } from './posts.mjs';

const launch = process.argv.includes('--launch');
const errors = [], warns = [];
const all = { ko: load('ko'), en: load('en') };
const has = (lang, id) => all[lang].some((p) => p.id === id);

for (const p of [...all.ko, ...all.en]) {
  const name = `${p.lang}/${p.file}`;
  const err = (m) => errors.push(`${name}: ${m}`), warn = (m) => warns.push(`${name}: ${m}`);
  if (p.error) { err(p.error); continue; }
  const { data: d, body, id, date } = p, en = p.lang === 'en', prose = body.replace(/```[\s\S]*?```/g, '');

  if (!/^[a-z0-9-]+$/.test(id)) err('파일 이름은 영문 소문자, 숫자, 하이픈만 씁니다');
  for (const k of ['title', 'description', 'category', 'pubDate']) if (!d[k]) err(`${k}가 비어 있습니다`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) err('pubDate는 2027-01-05 형식으로 씁니다');
  if (!books[p.lang].series.some((s) => s.id === d.category)) err(`없는 분류입니다: ${d.category}`);
  if (typeof d.draft !== 'boolean') err('draft를 true나 false로 적어 주세요');
  const maxTitle = en ? 75 : 60, [lo, hi] = en ? [70, 170] : [50, 160];
  const tl = (d.title ?? '').length, dl = (d.description ?? '').length;
  if (tl > maxTitle) warn(`제목이 ${tl}자입니다. ${maxTitle}자 이하가 좋습니다`);
  if (dl < lo || dl > hi) warn(`설명이 ${dl}자입니다. ${lo}~${hi}자가 좋습니다`);
  if (!(d.summary?.length >= 2)) err("summary('먼저 결론')를 두 줄 이상 적어 주세요");
  if (!d.checked) err('checked에 무엇을 어떻게 확인했는지 적어 주세요');
  if (d.category === 'tools' && !d.sources?.length) err('도구 비교 글에는 공식 출처가 필요합니다');
  if (en ? body.split(/\s+/).length < 400 : body.replace(/\s/g, '').length < 1000) err(`본문이 너무 짧습니다(${en ? '400단어' : '공백 제외 1,000자'} 이상)`);
  if ((body.match(/^## /gm) ?? []).length < 3) err('소제목(##)이 3개 이상 필요합니다');
  if (/^# /m.test(prose)) err('본문에는 # 제목을 쓰지 않습니다');
  if (/\*\*[^*\n]*[^\s*가-힣A-Za-z0-9]\*\*(?=[가-힣A-Za-z0-9])/.test(prose)) err('굵은 글씨가 풀려 **가 그대로 보입니다. 따옴표나 괄호를 ** 밖으로 빼세요');
  if (/TODO|TBD|lorem|\[메모/i.test(body)) err('마무리하지 않은 표시가 남아 있습니다');
  if (/01[016789][- .]?(?!0000)\d{3,4}[- .]?\d{4}/.test(body)) err('실제 전화번호처럼 보이는 숫자가 있습니다');
  if (/\d{6}-[1-4]\d{6}/.test(body)) err('주민등록번호처럼 보이는 숫자가 있습니다');
  if (/제가 (직접 )?(써 ?보|사용해 ?보|해 ?보)|\bI(?:’ve| have)? (?:used|tried|worked|spent|learned)\b|\bin my experience\b/i.test(prose)) warn('직접 해 봤다는 문장이 있습니다. 운영자가 실제로 한 일인지 확인하세요');
  for (const [, url] of body.matchAll(/\]\((\/[^)#]*)/g)) {
    const m = url.match(/^(\/en)?\/posts\/([^/]+)\/$/);
    if (m ? !has(m[1] ? 'en' : 'ko', m[2]) : url.startsWith('/files/') && !fs.existsSync(`public${url}`)) err(`깨진 내부 링크: ${url}`);
    const target = m && all[m[1] ? 'en' : 'ko'].find((x) => x.id === m[2]);
    if (target && p.data.draft === false && (target.data?.draft !== false || target.date > date)) err(`이 글이 공개될 때 아직 공개되지 않은 글로 연결됩니다: ${url}`);
  }
}
for (const list of Object.values(all)) {
  const seen = new Map();
  for (const p of list) {
    const k = (p.data?.title ?? '').replace(/\s/g, '').toLowerCase();
    if (k && seen.has(k)) errors.push(`${p.id}: ${seen.get(k)}와 제목이 같습니다`);
    seen.set(k, p.id);
  }
}
if (launch) {
  if (site.url.includes('example.com')) errors.push('site.config.mjs: url에 도메인을 넣어 주세요');
  if (!site.contactEmail) errors.push('site.config.mjs: contactEmail을 넣어 주세요');
  if (!site.googleVerification) warns.push('site.config.mjs: 구글 서치콘솔 확인 코드가 없습니다');
  if (!site.naverVerification) warns.push('site.config.mjs: 네이버 서치어드바이저 확인 코드가 없습니다');
}
if (site.adsense.client && !/^ca-pub-\d{16}$/.test(site.adsense.client)) errors.push('site.config.mjs: adsense.client는 ca-pub-와 숫자 16자리입니다');

for (const [lang, label] of [['ko', '한국어'], ['en', '영어']]) {
  const ok = all[lang].filter((p) => !p.error);
  const queued = ok.filter((p) => p.data.draft === false && !p.live), drafts = ok.filter((p) => p.data.draft !== false);
  console.log(`${label}: 공개 ${ok.filter((p) => p.live).length}편, 예약 ${queued.length}편, 승인 대기 ${drafts.length}편 (기준일 ${today})`);
  for (const p of queued) console.log(`  예약 ${p.date} ${p.data.title}`);
  for (const p of drafts) console.log(`  대기 ${p.date} ${p.data.title}`);
}
if (!all.en.some((p) => p.live)) console.log('영어판 꺼짐: 공개된 영어 글이 생기면 언어 전환 버튼과 함께 켜집니다');
for (const w of warns) console.log(`주의  ${w}`);
for (const e of errors) console.error(`오류  ${e}`);
if (errors.length) process.exit(1);
console.log('검사 통과');
