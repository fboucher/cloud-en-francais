import type { APIContext } from 'astro';
import { getPosts, postUrl, description } from '../lib/posts';
import { SITE_TITLE, SITE_DESCRIPTION, AUTHOR } from '../consts';

// https://llmstxt.org : a short Markdown guide to the site for AI assistants.
export async function GET(context: APIContext) {
  const site = context.site!;
  const posts = await getPosts();
  const abs = (p: string) => new URL(p, site).href;
  const body = `# ${SITE_TITLE}

> ${SITE_DESCRIPTION}

Blogue francophone de ${AUTHOR.name} (Canada) sur le développement, le cloud et l'IA : Microsoft Azure, .NET et Aspire, agents IA, conteneurs, DevOps, automatisation et bonnes pratiques. Tout le contenu est en français. Version complète des billets : ${abs('/llms-full.txt')}

## Pages

- [À propos de l'auteur](${abs('/apropos')}): qui est ${AUTHOR.name}
- [Vidéos](${abs('/videos')}): la chaîne YouTube Cloud en français
- [Archives](${abs('/posts')}): tous les billets par année
- [Flux RSS](${abs('/feed.rss')})

## Billets

${posts.map((p) => `- [${p.data.title}](${abs(postUrl(p))}) (${p.data.Published.toISOString().slice(0, 10)}): ${description(p)}`).join('\n')}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
