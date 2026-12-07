// Social preview images (Open Graph): the featured image as a JPEG at most
// 1200px wide, the format every network accepts (some refuse GIF or WebP).
import type { APIRoute, GetStaticPaths } from 'astro';
import sharp from 'sharp';
import { getPosts } from '../../lib/posts';
import { featuredImage, OG_MAX_WIDTH } from '../../lib/images';

export const getStaticPaths: GetStaticPaths = async () => {
  const paths = [];
  for (const post of await getPosts()) {
    const img = await featuredImage(post);
    if (img?.kind === 'local') paths.push({ params: { slug: post.id }, props: { file: img.file } });
  }
  return paths;
};

export const GET: APIRoute = async ({ props }) => {
  const data = await sharp(props.file as string)
    .resize({ width: OG_MAX_WIDTH, withoutEnlargement: true })
    .flatten({ background: '#ffffff' })
    .jpeg({ quality: 82, mozjpeg: true })
    .toBuffer();
  return new Response(new Uint8Array(data), { headers: { 'Content-Type': 'image/jpeg' } });
};
