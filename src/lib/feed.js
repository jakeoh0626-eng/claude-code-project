import rss from '@astrojs/rss';
import { published } from './posts';
import { root, brand } from './i18n';
import { site } from '../../site.config.mjs';

export const feed = async (lang) => {
  const b = brand(lang);
  return rss({
    title: b.name, description: b.description, site: `${site.url}${root(lang)}/`,
    items: (await published(lang)).map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.pubDate, link: `${root(lang)}/posts/${p.id}/` })),
    customData: `<language>${lang}</language>`,
  });
};
