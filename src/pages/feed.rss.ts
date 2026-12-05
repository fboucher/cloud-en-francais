import rss from '@astrojs/rss';
import type { APIContext } from 'astro';
import { getPosts, postUrl, description } from '../lib/posts';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';

export async function GET(context: APIContext) {
  const posts = await getPosts();
  return rss({
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    site: context.site!,
    customData: '<language>fr-ca</language>',
    items: posts.slice(0, 20).map((post) => ({
      title: post.data.title,
      pubDate: post.data.Published,
      description: description(post),
      link: postUrl(post),
      categories: post.data.tags,
    })),
  });
}
