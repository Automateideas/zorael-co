import { siteMarkdown } from "@/lib/site-markdown";

export const revalidate = 43200;

export async function GET() {
  return new Response(await siteMarkdown(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
