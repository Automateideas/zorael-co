import { SITE } from "@/lib/site";

export function GET() {
  const lines = [
    "User-agent: *",
    "Allow: /",
    "Disallow: /admin",
    "Disallow: /account",
    "Disallow: /bag",
    "Disallow: /checkout",
    "Disallow: /api/",
    "Disallow: /offline",
    "",
    `Sitemap: ${SITE.url}/sitemap.xml`,
    `Host: ${SITE.url}`,
    "",
    "# Content Signals",
    "Content-Signal: search=yes, ai-summarize=yes, ai-train=no",
    "",
    "# LLM-friendly summary",
    `LLMs-txt: ${SITE.url}/llms.txt`,
  ];

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
