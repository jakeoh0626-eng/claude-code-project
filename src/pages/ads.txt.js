import { site } from '../../site.config.mjs';
// 애드센스 client(ca-pub-…)를 넣으면 공식 형식의 한 줄이 생깁니다.
export const GET = () => {
  const id = site.adsense.client.replace(/^ca-/, '');
  return new Response(id ? `google.com, ${id}, DIRECT, f08c47fec0942fa0\n` : '# 애드센스 연결 전\n', { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
