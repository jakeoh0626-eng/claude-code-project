import { site, series, seriesEn } from '../../site.config.mjs';

export type Lang = 'ko' | 'en';
export const root = (lang: Lang) => (lang === 'en' ? '/en' : '');
export const seriesFor = (lang: Lang) => (lang === 'en' ? seriesEn : series);
export const seriesOf = (lang: Lang, id: string) => seriesFor(lang).find((s) => s.id === id)!;
export const markOf = (s: any) => s.mark ?? s.dow;
export const brand = (lang: Lang) => (lang === 'en' ? site.en : site);

export const ui = {
  ko: {
    skip: '본문으로 건너뛰기', nav: '주제', info: '사이트 정보', switchTo: 'English', switchLabel: 'Read in English',
    about: '소개', editorial: '글 작성 원칙', privacy: '개인정보처리방침', contact: '문의',
    seeTopics: '요일별 주제 보기', topics: '요일마다 주제가 다릅니다', latest: '최근 글', all: '전체 글', seeAll: '전체 글 보기',
    allDesc: '칼퇴노트에 올라온 모든 글 목록입니다.',
    catDesc: (s: any) => `${s.desc}. 매주 ${s.dow}요일에 새 글이 올라옵니다.`,
    toc: '목차', first: '먼저 결론', checked: '확인한 자료', next: '이어서 볼 글', updated: (d: string) => `${d} 수정`, read: (n: number) => `${n}분 읽기`, ad: '광고',
  },
  en: {
    skip: 'Skip to content', nav: 'Topics', info: 'About this site', switchTo: '한국어', switchLabel: '한국어로 보기',
    about: 'About', editorial: 'How we write', privacy: 'Privacy', contact: 'Contact',
    seeTopics: 'See the topics', topics: 'What we cover', latest: 'Latest', all: 'All posts', seeAll: 'See all posts',
    allDesc: 'Every post on Kaltoe Note.',
    catDesc: (s: any) => `${s.desc}.`,
    toc: 'On this page', first: 'The short version', checked: 'What we checked', next: 'Read next', updated: (d: string) => `Updated ${d}`, read: (n: number) => `${n} min read`, ad: 'Advertisement',
  },
} as const;
