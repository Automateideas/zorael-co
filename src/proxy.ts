import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";

/** q-value the Accept header gives `type` (exact match only; 0 if absent). */
function acceptQ(accept: string, type: string): number {
  for (const part of accept.toLowerCase().split(",")) {
    const [media, ...params] = part.trim().split(";");
    if (media.trim() !== type) continue;
    const q = params.map((p) => p.trim()).find((p) => p.startsWith("q="));
    const value = q ? Number(q.slice(2)) : 1;
    return Number.isFinite(value) ? value : 0;
  }
  return 0;
}

/**
 * Agents that ask for Markdown get it; browsers never list text/markdown, so
 * they keep the HTML. A tie goes to Markdown: a client that names it at all
 * is an agent that can read it.
 */
function prefersMarkdown(accept: string): boolean {
  const md = acceptQ(accept, "text/markdown");
  return md > 0 && md >= acceptQ(accept, "text/html");
}

export async function proxy(request: NextRequest) {
  const pathname = request.nextUrl.pathname;
  const isHome = pathname === "/";

  if (isHome && prefersMarkdown(request.headers.get("accept") ?? "")) {
    const response = NextResponse.rewrite(new URL("/index.md", request.url));
    response.headers.set("Vary", "Accept");
    return response;
  }

  // No-op until Supabase is configured, so the site still runs without it.
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY
  ) {
    const response = NextResponse.next();
    response.headers.set("x-pathname", pathname);
    return response;
  }

  const response = await updateSession(request);
  if (response) {
    response.headers.set("x-pathname", pathname);
  }
  return response;
}

export const config = {
  matcher: [
    // Skip static assets, PWA files and payment webhooks.
    "/((?!_next/static|_next/image|favicon.ico|sw.js|manifest.webmanifest|icons|icon|apple-icon|api/webhooks|.*\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)",
  ],
};
