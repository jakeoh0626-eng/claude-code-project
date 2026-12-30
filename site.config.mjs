// 운영자가 바꾸는 값은 전부 이 파일에 있습니다.
export const site = {
  name: '칼퇴노트',
  tagline: 'AI로 야근을 줄이는 직장인 업무 노트',
  description:
    '엑셀 정리, 영어 메일, 회의록, 보고서처럼 매일 하는 일을 AI와 자동화로 줄이는 방법을 하루 한 편씩 정리합니다.',

  // 영어판(/en/) 문구
  en: {
    name: 'Kaltoe Note',
    tagline: 'Working with Korean companies, explained',
    description:
      'Emails, job titles, meetings and the things left unsaid. Short, practical notes for people who work with Korean clients and colleagues.',
  },

  // 1) 사이트 주소. 지금은 무료 주소이고, 도메인을 사면 바꿉니다. 끝에 / 를 붙이지 않습니다.
  url: 'https://kaltoenote.pages.dev',

  // 2) 문의용 메일. 문의와 개인정보 안내 페이지에 공개됩니다.
  contactEmail: 'jakeoh626@gmail.com',

  // 3) 검색엔진 소유 확인 코드(content 값만). 없으면 비워 둡니다.
  googleVerification: '',
  naverVerification: '',

  // 4) 애드센스. 승인 신청 단계에서 client만 넣으면 확인 코드와 ads.txt가 자동으로 생깁니다.
  adsense: {
    client: '', // 예: ca-pub-1234567890123456
    slotInArticle: '', // 승인 후 만든 '콘텐츠 내' 광고 단위 ID
    slotBottom: '', // 승인 후 만든 '디스플레이' 광고 단위 ID
  },
};

// 요일마다 주제가 정해져 있습니다. day: 0=일요일
export const series = [
  { id: 'excel', day: 1, dow: '월', name: '엑셀·시트', desc: '지저분한 표를 정리하고 반복 계산을 줄이는 수식과 요령' },
  { id: 'english', day: 2, dow: '화', name: '영어 메일', desc: '바로 붙여 쓸 수 있는 업무 영어 문장과 뉘앙스' },
  { id: 'docs', day: 3, dow: '수', name: '회의·보고서', desc: '회의록, 보고서, 발표 자료를 빨리 끝내는 방법' },
  { id: 'tools', day: 4, dow: '목', name: 'AI 도구 비교', desc: '요금, 한도, 쓰임새를 공식 자료로 비교' },
  { id: 'automation', day: 5, dow: '금', name: '업무 자동화', desc: '매일 하는 일을 한 번만 설정해 두는 방법' },
  { id: 'prompt', day: 6, dow: '토', name: '프롬프트', desc: '복사해서 빈칸만 채우는 업무용 프롬프트' },
  { id: 'basics', day: 0, dow: '일', name: 'AI 기초·보안', desc: '회사에서 AI를 쓰기 전에 알아야 할 것' },
];

// 영어판 주제. 요일 대신 한글 한 글자를 표지로 씁니다.
export const seriesEn = [
  { id: 'email', mark: '글', gloss: 'geul, writing', name: 'Emails and messages', desc: 'Templates and phrases you can copy, with what each line does' },
  { id: 'titles', mark: '님', gloss: 'nim, the respectful ending after a name or title', name: 'Names and titles', desc: 'Who is who, and what to call them' },
  { id: 'meetings', mark: '말', gloss: 'mal, words', name: 'Meetings and meaning', desc: 'What was said, what was meant, and what to do next' },
];
