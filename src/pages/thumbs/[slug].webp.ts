// Small thumbnails for post lists, made at build time from each post's featured image.
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getPosts } from '../../lib/posts';
import { thumbnailSource, THUMB } from '../../lib/images';

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = [];
  for (const post of await getPosts()) {
    const source = await thumbnailSource(post);
    if (source) paths.push({ params: { slug: post.id }, props: { source } });
  }
  return paths;
};

export const GET: APIRoute = async ({ props }) => {
  const data = await sharp(props.source as string | Buffer)
    .resize(THUMB.width * 2, THUMB.height * 2, { fit: 'cover', position: 'attention' })
    .webp({ quality: 72 })
    .toBuffer();
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/webp' } });
};
