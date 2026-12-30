import rss from '@astrojs/rss';
import { published } from '../lib/posts';
import { site } from '../../site.config.mjs';
export async function GET(context) {
  const posts = await published();
  return rss({
    title: site.name, description: site.description, site: context.site,
    items: posts.map((p) => ({ title: p.data.title, description: p.data.description, pubDate: p.data.pubDate, link: `/posts/${p.id}/` })),
    customData: '<language>ko</language>',
  });
}
