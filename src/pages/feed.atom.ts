import type { APIContext } from 'astro';
import { getPosts, postUrl, description } from '../lib/posts';
import { SITE_TITLE, SITE_INTRO, AUTHOR } from '../consts';

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export async function GET(context: APIContext) {
  const site = context.site!;
  const posts = (await getPosts()).slice(0, 20);
  const entries = posts.map((post) => {
    const url = new URL(postUrl(post), site).href;
    return `  <entry>
    <title>${esc(post.data.title)}</title>
    <link href="${esc(url)}" />
    <id>${esc(url)}</id>
    <updated>${post.data.Published.toISOString()}</updated>
    <summary>${esc(description(post))}</summary>
${post.data.tags.map((t) => `    <category term="${esc(t)}" />`).join('\n')}
  </entry>`;
  }).join('\n');
  const xml = `<?xml version="1.0" encoding="utf-8"?>
<feed xmlns="http://www.w3.org/2005/Atom" xml:lang="fr-CA">
  <title>${esc(SITE_TITLE)}</title>
  <subtitle>${esc(SITE_INTRO)}</subtitle>
  <link href="${site.href}" />
  <link rel="self" href="${new URL('/feed.atom', site).href}" />
  <id>${site.href}</id>
  <updated>${posts[0]?.data.Published.toISOString() ?? new Date().toISOString()}</updated>
  <author><name>${esc(AUTHOR.name)}</name></author>
${entries}
</feed>`;
  return new Response(xml, { headers: { 'Content-Type': 'application/atom+xml; charset=utf-8' } });
}
