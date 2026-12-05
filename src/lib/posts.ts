import { getCollection, type CollectionEntry } from 'astro:content';
import { statiqSlug } from './slug';
import { SITE_LOGO } from '../consts';

export type Post = CollectionEntry<'posts'>;

export async function getPosts(): Promise<Post[]> {
  const posts = await getCollection('posts', ({ data }) => !data.draft);
  return posts.sort((a, b) => b.data.Published.valueOf() - a.data.Published.valueOf());
}

export const postUrl = (post: Post) => `/posts/${post.id}.html`;

export const formatDate = (date: Date) =>
  date.toLocaleDateString('fr-FR', { year: 'numeric', month: 'long', day: 'numeric', timeZone: 'UTC' });

export interface Tag { slug: string; label: string; posts: Post[] }

/** Tags are grouped case-insensitively by their URL slug, like Statiq did. */
export function getTags(posts: Post[]): Tag[] {
  const map = new Map<string, Tag>();
  for (const post of posts) {
    for (const raw of post.data.tags) {
      const label = raw.trim();
      const slug = statiqSlug(label);
      if (!slug) continue;
      const tag = map.get(slug) ?? { slug, label, posts: [] };
      if (!tag.posts.includes(post)) tag.posts.push(post);
      map.set(slug, tag);
    }
  }
  return [...map.values()].sort((a, b) => b.posts.length - a.posts.length || a.label.localeCompare(b.label, 'fr'));
}

/** Plain text of the post, used for excerpts and meta descriptions. */
export function plainText(markdown = ''): string {
  return markdown
    .replace(/```[\s\S]*?```/g, ' ')
    .replace(/<(script|style|iframe)[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/!\[[^\]]*\]\[[^\]]*\]/g, ' ')
    .replace(/^\s*\[[^\]]+\]:\s*\S+.*$/gm, ' ')
    .replace(/\[([^\]]+)\]\s?\([^)]*\)/g, '$1')
    .replace(/\[([^\]]+)\]\[[^\]]*\]/g, '$1')
    .replace(/^#{1,6}\s+.*$/gm, ' ')
    .replace(/[*_`>~]/g, '')
    .replace(/&nbsp;/g, ' ');
}

function firstParagraph(markdown = ''): string {
  const paragraphs = plainText(markdown)
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\s+/g, ' ').trim())
    .filter((p) => p.length > 40);
  return paragraphs[0] ?? '';
}

function truncate(text: string, max: number): string {
  if (text.length <= max) return text;
  const cut = text.slice(0, max);
  return cut.slice(0, cut.lastIndexOf(' ')).replace(/[,;:.\s]+$/, '') + '…';
}

export const excerpt = (post: Post) => truncate(post.data.Lead ?? firstParagraph(post.body), 320);

export const description = (post: Post) =>
  truncate(post.data.description ?? post.data.Lead ?? firstParagraph(post.body), 160);

/** Image for social cards: front matter, else first image of the post, else the logo. */
export function postImage(post: Post): string {
  const fm = post.data.Image ?? post.data.image ?? post.data['featured-image'];
  if (fm) return fm.trim();
  const body = post.body ?? '';
  const md = body.match(/!\[[^\]]*\]\(\s*([^)\s]+)/);
  const html = body.match(/<img[^>]+src=["']([^"']+)["']/i);
  const ref = body.match(/^\s*\[[^\]]+\]:\s*(\S+\.(?:png|jpe?g|gif|webp))/im);
  return (md?.[1] ?? html?.[1] ?? ref?.[1] ?? SITE_LOGO).trim();
}

export const wordCount = (post: Post) => plainText(post.body).split(/\s+/).filter(Boolean).length;
