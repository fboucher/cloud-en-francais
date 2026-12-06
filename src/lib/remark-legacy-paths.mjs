// Posts written for Statiq reference images as "../content/images/...".
// That worked because posts lived at /posts/xyz.html. Make them absolute
// ("/content/images/...") so they keep working without editing the posts.
// Also maps "language-xyz" code fences (old Ghost/Prism style) to "xyz".
function visit(node, fn) {
  fn(node);
  if (node.children) for (const child of node.children) visit(child, fn);
}
// YouTube embeds: each <iframe> pulls ~1 MB of player scripts, even if never played.
// Replace it with a light thumbnail link; a small script (see Base.astro) swaps in
// the real player on click. Without JavaScript the link opens the video on YouTube.
const YT = /<iframe\b[^>]*\bsrc=["'](?:https?:)?\/\/www\.youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})[^"']*["'][^>]*>\s*<\/iframe>/gi;
const esc = (s) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
function liteYouTube(html) {
  return html.replace(YT, (tag, id) => {
    const t = tag.match(/\btitle=["']([^"']+)["']/i)?.[1];
    const title = t && !/^youtube video player$/i.test(t) ? t : 'Vidéo YouTube';
    return `<a class="yt" href="https://www.youtube.com/watch?v=${id}" data-yt="${id}" data-title="${esc(title)}">` +
      `<img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="${esc(title)}" loading="lazy" decoding="async" width="480" height="360">` +
      `<span class="yt-play" aria-hidden="true"></span><span class="sr-only">Lire la vidéo : ${esc(title)}</span></a>`;
  }).replace(/<iframe\b(?![^>]*\bloading=)/gi, '<iframe loading="lazy"');
}
const fix = (url) => (typeof url === 'string' ? url.replace(/^(\.\.\/)+content\//, '/content/') : url);

export default function remarkLegacyPaths() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'image' || node.type === 'definition' || node.type === 'link') node.url = fix(node.url);
      if (node.type === 'html' && typeof node.value === 'string') node.value = liteYouTube(node.value.replace(/(["'(])(\.\.\/)+content\//g, '$1/content/'));
      if (node.type === 'code' && node.lang?.startsWith('language-')) node.lang = node.lang.slice(9);
    });
  };
}
