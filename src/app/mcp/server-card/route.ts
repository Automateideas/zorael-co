import {
  SERVER_CARD_MEDIA_TYPE,
  corsPreflight,
  serverCardResponse,
} from "@/lib/server-card";

/** `<streamable-http-url>/server-card`, the location SEP-2127 recommends. */
export function GET(request: Request) {
  const accept = request.headers.get("accept") ?? "";
  return serverCardResponse(
    request,
    accept.includes(SERVER_CARD_MEDIA_TYPE) ? SERVER_CARD_MEDIA_TYPE : "application/json",
  );
}

export const OPTIONS = corsPreflight;
