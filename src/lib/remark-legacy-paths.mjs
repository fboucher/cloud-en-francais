// Posts written for Statiq reference images as "../content/images/...".
// That worked because posts lived at /posts/xyz.html. Make them absolute
// ("/content/images/...") so they keep working without editing the posts.
// Also maps "language-xyz" code fences (old Ghost/Prism style) to "xyz".
function visit(node, fn) {
  fn(node);
  if (node.children) for (const child of node.children) visit(child, fn);
}
const fix = (url) => (typeof url === 'string' ? url.replace(/^(\.\.\/)+content\//, '/content/') : url);

export default function remarkLegacyPaths() {
  return (tree) => {
    visit(tree, (node) => {
      if (node.type === 'image' || node.type === 'definition' || node.type === 'link') node.url = fix(node.url);
      if (node.type === 'html' && typeof node.value === 'string') node.value = node.value.replace(/(["'(])(\.\.\/)+content\//g, '$1/content/');
      if (node.type === 'code' && node.lang?.startsWith('language-')) node.lang = node.lang.slice(9);
    });
  };
}
