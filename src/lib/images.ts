// Featured image of a post, used for the thumbnails in post lists and for
// social previews (Open Graph, Twitter, JSON-LD).
//
// Rule: the `image` front matter field (or the older `Image` / `featured-image`)
// when it is set, otherwise the first image of the post (a YouTube video counts,
// it is shown as its thumbnail), otherwise none.
//
// Images live in public/ (to keep their old /content/images/... URLs), which
// Astro's <Image> cannot process. So thumbnails and social images are made at
// build time with sharp (the same library Astro uses) by the endpoints in
// src/pages/thumbs/ and src/pages/og/.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import sharp from 'sharp';
import type { Post } from './posts';

/** Thumbnail size in the lists (CSS px); the file is made at 2x for sharp screens. */
export const THUMB = { width: 144, height: 96 };
/** Largest width of the social preview image. */
export const OG_MAX_WIDTH = 1200;

const PUBLIC_DIR = join(process.cwd(), 'public');

// Buttons and badges are not a good picture of a post.
const IGNORED = /azuredeploy\.net|deploytoazure|shields\.io|badge|aka\.ms\/deploytoazurebutton/i;
// Smaller than this, it is an icon, not a picture.
const MIN_SIZE = 120;

export type FeaturedImage =
  | { kind: 'local'; src: string; file: string; width: number; height: number }
  | { kind: 'remote'; src: string };

/** "../content/images/x.png" (Statiq style) -> "/content/images/x.png". */
const normalize = (url: string) => url.trim().replace(/^<|>$/g, '').replace(/^(\.\.\/)+content\//, '/content/').replace(/^content\//, '/content/');

/** Every image URL of the Markdown body, in the order they appear. */
function bodyImages(markdown = ''): string[] {
  // Code samples may contain things that look like images.
  const body = markdown.replace(/```[\s\S]*?```/g, ' ').replace(/`[^`\n]*`/g, ' ');
  const refs = new Map<string, string>();
  for (const m of body.matchAll(/^\s{0,3}\[([^\]]+)\]:\s*<?(\S+?)>?(?:\s|$)/gm)) refs.set(m[1].toLowerCase(), m[2]);

  const found: { index: number; url: string }[] = [];
  for (const m of body.matchAll(/!\[[^\]]*\]\(\s*<?([^)\s>]+)/g)) found.push({ index: m.index!, url: m[1] });
  for (const m of body.matchAll(/!\[([^\]]*)\](?:\[([^\]]*)\])?(?![(:])/g)) {
    const url = refs.get((m[2] || m[1]).toLowerCase());
    if (url) found.push({ index: m.index!, url });
  }
  for (const m of body.matchAll(/<img\b[^>]*?\bsrc=["']([^"']+)["']/gi)) found.push({ index: m.index!, url: m[1] });
  // A YouTube embed is shown as its thumbnail (see remark-legacy-paths.mjs), so it counts as an image.
  for (const m of body.matchAll(/<iframe\b[^>]*?\bsrc=["'](?:https?:)?\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})/gi))
    found.push({ index: m.index!, url: `https://i.ytimg.com/vi/${m[1]}/hqdefault.jpg` });
  return found.sort((a, b) => a.index - b.index).map((f) => f.url);
}

async function resolve(url: string): Promise<FeaturedImage | undefined> {
  const src = normalize(url);
  if (!src || IGNORED.test(src) || src.startsWith('data:')) return undefined;
  if (/^(https?:)?\/\//i.test(src)) return { kind: 'remote', src: src.startsWith('//') ? 'https:' + src : src };
  if (!src.startsWith('/')) return undefined;
  const file = join(PUBLIC_DIR, decodeURIComponent(src.split(/[?#]/)[0]));
  if (!file.startsWith(PUBLIC_DIR) || !existsSync(file)) return undefined;
  try {
    const { width = 0, height = 0 } = await sharp(file).metadata();
    if (width < MIN_SIZE || height < MIN_SIZE) return undefined;
    return { kind: 'local', src, file, width, height };
  } catch {
    return undefined; // not an image sharp can read
  }
}

const cache = new Map<string, Promise<FeaturedImage | undefined>>();

/** The post's featured image, or undefined when it has none. */
export function featuredImage(post: Post): Promise<FeaturedImage | undefined> {
  let result = cache.get(post.id);
  if (!result) {
    result = (async () => {
      const fm = post.data.image ?? post.data.Image ?? post.data['featured-image'];
      // An image set in the front matter is used as is, even if it is small.
      if (fm) {
        const img = await resolve(fm);
        if (img) return img;
      }
      for (const url of bodyImages(post.body)) {
        const img = await resolve(url);
        if (img) return img;
      }
      return undefined;
    })();
    cache.set(post.id, result);
  }
  return result;
}

// YouTube's hqdefault has black bars; mqdefault is 16:9 and smaller.
const youtubeThumb = (src: string) => src.replace(/(\/vi\/[\w-]{11}\/)(?:hq|sd|maxres)default\.jpg$/, '$1mqdefault.jpg');

const downloads = new Map<string, Promise<Buffer | undefined>>();

/** Downloads a remote image once per build; undefined if it cannot be reached. */
function download(url: string): Promise<Buffer | undefined> {
  let result = downloads.get(url);
  if (!result) {
    result = fetch(url, { signal: AbortSignal.timeout(15000) })
      .then(async (res) => (res.ok ? Buffer.from(await res.arrayBuffer()) : undefined))
      .then(async (buf) => (buf && (await sharp(buf).metadata()).width ? buf : undefined))
      .catch(() => undefined);
    downloads.set(url, result);
  }
  return result;
}

/**
 * Source of the list thumbnail of a post: a file path or a downloaded image.
 * Remote images are downloaded at build time, so every thumbnail is a small
 * WebP served by the site. undefined when the post has no usable image.
 */
export async function thumbnailSource(post: Post): Promise<string | Buffer | undefined> {
  const img = await featuredImage(post);
  if (!img) return undefined;
  return img.kind === 'local' ? img.file : download(youtubeThumb(img.src));
}

/** Image shown beside the summary in post lists, or undefined. */
export async function thumbnail(post: Post): Promise<string | undefined> {
  const img = await featuredImage(post);
  if (!img) return undefined;
  if (await thumbnailSource(post)) return `/thumbs/${post.id}.webp`;
  // The remote image could not be downloaded during the build: link to it directly.
  return youtubeThumb(img.src);
}

/** Image for social previews (Open Graph...), or undefined. */
export async function socialImage(post: Post): Promise<{ src: string; width?: number; height?: number } | undefined> {
  const img = await featuredImage(post);
  if (!img) return undefined;
  if (img.kind === 'remote') return { src: img.src };
  const width = Math.min(img.width, OG_MAX_WIDTH);
  return { src: `/og/${post.id}.jpg`, width, height: Math.round((img.height * width) / img.width) };
}
