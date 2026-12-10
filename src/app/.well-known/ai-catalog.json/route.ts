import { aiCatalog, corsPreflight } from "@/lib/server-card";

export function GET() {
  return new Response(JSON.stringify(aiCatalog(), null, 2), {
    headers: {
      "Content-Type": "application/ai-catalog+json; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
      "Access-Control-Allow-Origin": "*",
    },
  });
}

export const OPTIONS = corsPreflight;
