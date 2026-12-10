import { handleMcpMessage, MCP_PROTOCOL_VERSIONS } from "@/lib/mcp-server";

/**
 * Streamable HTTP MCP endpoint, stateless: every POST is answered with a
 * single JSON body, there are no sessions, and no server-initiated SSE stream.
 */

export const dynamic = "force-dynamic";

const MAX_BODY = 64 * 1024;

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, GET, OPTIONS",
  "Access-Control-Allow-Headers":
    "Content-Type, Accept, Mcp-Protocol-Version, Mcp-Session-Id, Last-Event-ID",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...CORS, "Content-Type": "application/json", "Cache-Control": "no-store" },
  });
}

function rpcError(code: number, message: string, status: number) {
  return json({ jsonrpc: "2.0", id: null, error: { code, message } }, status);
}

export async function POST(request: Request) {
  const version = request.headers.get("mcp-protocol-version");
  if (
    version &&
    !MCP_PROTOCOL_VERSIONS.includes(version as (typeof MCP_PROTOCOL_VERSIONS)[number])
  ) {
    return rpcError(-32600, `Unsupported MCP-Protocol-Version: ${version}`, 400);
  }

  const text = await request.text();
  if (text.length > MAX_BODY) return rpcError(-32600, "Request too large", 413);

  let message: unknown;
  try {
    message = JSON.parse(text);
  } catch {
    return rpcError(-32700, "Parse error", 400);
  }

  // JSON-RPC batches (accepted by older protocol versions).
  if (Array.isArray(message)) {
    if (message.length === 0 || message.length > 20) {
      return rpcError(-32600, "Invalid Request", 400);
    }
    const replies = (await Promise.all(message.map(handleMcpMessage))).filter(
      (r) => r !== null,
    );
    return replies.length ? json(replies) : new Response(null, { status: 202, headers: CORS });
  }

  const reply = await handleMcpMessage(message);
  return reply ? json(reply) : new Response(null, { status: 202, headers: CORS });
}

/** No server-initiated stream is offered. */
export function GET() {
  return new Response(null, { status: 405, headers: { ...CORS, Allow: "POST, OPTIONS" } });
}

export function OPTIONS() {
  return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Max-Age": "86400" } });
}
