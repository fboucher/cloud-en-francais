import type { APIContext } from 'astro';

// Search engines and AI assistants are welcome: the goal is visibility.
export function GET(context: APIContext) {
  const body = `User-agent: *
Allow: /

# Assistants IA et moteurs de réponse : bienvenue
User-agent: GPTBot
User-agent: OAI-SearchBot
User-agent: ChatGPT-User
User-agent: ClaudeBot
User-agent: Claude-SearchBot
User-agent: Claude-User
User-agent: PerplexityBot
User-agent: Google-Extended
User-agent: Applebot-Extended
User-agent: Bingbot
Allow: /

Sitemap: ${new URL('/sitemap-index.xml', context.site).href}
`;
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
