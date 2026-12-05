import type { APIContext } from 'astro';
import { getPosts, postUrl } from '../lib/posts';
import { SITE_TITLE, SITE_DESCRIPTION } from '../consts';

// Every post as Markdown in one file, so AI assistants can read the whole blog.
export async function GET(context: APIContext) {
  const posts = await getPosts();
  const fix = (md = '') => md.replace(/(\]\(|\]:\s*|src=["'])(\.\.\/)+content\//g, `$1${context.site!.origin}/content/`);
  const body = [`# ${SITE_TITLE}\n\n> ${SITE_DESCRIPTION}\n`]
    .concat(posts.map((p) => `---\n\n# ${p.data.title}\n\nURL: ${new URL(postUrl(p), context.site).href}\nPublié le : ${p.data.Published.toISOString().slice(0, 10)}\nSujets : ${p.data.tags.join(', ')}\n\n${fix(p.body).trim()}\n`))
    .join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
