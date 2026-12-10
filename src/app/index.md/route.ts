import { SITE } from "@/lib/site";
import { siteMarkdown } from "@/lib/site-markdown";

/**
 * Markdown representation of the homepage. The proxy rewrites `/` here when a
 * client prefers `text/markdown`; it is also reachable directly at /index.md.
 */
export const revalidate = 43200;

export async function GET() {
  return new Response(await siteMarkdown(), {
    headers: {
      "Content-Type": "text/markdown; charset=utf-8",
      Vary: "Accept",
      Link: `<${SITE.url.replace(/\/+$/, "")}/>; rel="canonical"`,
    },
  });
}
