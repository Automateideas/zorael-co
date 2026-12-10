import { corsPreflight, serverCardResponse } from "@/lib/server-card";

/** Well-known alias of /mcp/server-card, where discovery scanners look. */
export function GET(request: Request) {
  return serverCardResponse(request, "application/json");
}

export const OPTIONS = corsPreflight;
