import { SITE } from "@/lib/site";

const base = SITE.url.replace(/\/+$/, "");

export function GET() {
  const card = {
    schema_version: "2025-03-26",
    name: SITE.name,
    description: SITE.description,
    url: base,
    provider: {
      name: SITE.name,
      url: base,
    },
    capabilities: {
      tools: false,
      resources: true,
      prompts: false,
    },
    resources: [
      {
        name: "product-catalog",
        description:
          "Browse the full product catalog including prices, categories, sizes and availability.",
        uri: `${base}/api/products`,
        mimeType: "application/json",
      },
      {
        name: "llms-txt",
        description:
          "Markdown summary of the site, its pages, products and policies — optimised for LLM consumption.",
        uri: `${base}/llms.txt`,
        mimeType: "text/plain",
      },
      {
        name: "sitemap",
        description: "XML sitemap listing every public URL on the site.",
        uri: `${base}/sitemap.xml`,
        mimeType: "application/xml",
      },
    ],
  };

  return Response.json(card);
}
