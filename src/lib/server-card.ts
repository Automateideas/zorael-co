import { SITE } from "./site";
import {
  MCP_CAPABILITIES,
  MCP_ENDPOINT,
  MCP_PROTOCOL_VERSIONS,
  MCP_SERVER_INFO,
} from "./mcp-server";

const base = SITE.url.replace(/\/+$/, "");

export const SERVER_CARD_MEDIA_TYPE = "application/mcp-server-card+json";

/**
 * MCP Server Card (SEP-1649 / SEP-2127, schema v1) for the /mcp endpoint.
 * https://github.com/modelcontextprotocol/experimental-ext-server-card
 *
 * The v1 schema itself carries identity and remotes only. `serverInfo`,
 * `transport` and `capabilities` repeat the same facts in the shape of the
 * earlier SEP-1649 draft, which discovery tools still read; the v1 schema
 * allows extra properties, and every value matches what `initialize` returns.
 */
export function serverCard() {
  return {
    $schema: "https://static.modelcontextprotocol.io/schemas/v1/server-card.schema.json",
    name: MCP_SERVER_INFO.name,
    version: MCP_SERVER_INFO.version,
    title: MCP_SERVER_INFO.title,
    description: "Search the ZORAEL & CO. luxury fashion catalog and read product details.",
    websiteUrl: base,
    icons: [
      { src: `${base}/logo.png`, mimeType: "image/png" },
      { src: `${base}/icon`, mimeType: "image/png" },
    ],
    remotes: [
      {
        type: "streamable-http",
        url: MCP_ENDPOINT,
        supportedProtocolVersions: [...MCP_PROTOCOL_VERSIONS],
      },
    ],
    serverInfo: {
      name: MCP_SERVER_INFO.name,
      title: MCP_SERVER_INFO.title,
      version: MCP_SERVER_INFO.version,
    },
    transport: { type: "streamable-http", endpoint: MCP_ENDPOINT },
    protocolVersion: MCP_PROTOCOL_VERSIONS[0],
    capabilities: MCP_CAPABILITIES,
    authentication: { required: false, schemes: [] },
    documentationUrl: `${base}/llms.txt`,
  };
}

const CORS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, HEAD, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, If-None-Match",
  "Access-Control-Expose-Headers": "ETag",
};

/** Stable as long as the card is: the card is built from constants. */
const body = JSON.stringify(serverCard(), null, 2);
const etag = `"${hash(body)}"`;

function hash(s: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < s.length; i++) {
    h ^= s.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return (h >>> 0).toString(16);
}

/** Serve the card with the CORS, caching and ETag headers discovery.md asks for. */
export function serverCardResponse(request: Request, contentType: string): Response {
  const headers = {
    ...CORS,
    "Cache-Control": "public, max-age=3600",
    ETag: etag,
  };
  if (request.headers.get("if-none-match") === etag) {
    return new Response(null, { status: 304, headers });
  }
  return new Response(body, {
    headers: { ...headers, "Content-Type": `${contentType}; charset=utf-8` },
  });
}

export function corsPreflight(): Response {
  return new Response(null, { status: 204, headers: { ...CORS, "Access-Control-Max-Age": "86400" } });
}

/** AI Catalog entry pointing at the card, for domain-level discovery. */
export function aiCatalog() {
  return {
    specVersion: "1.0",
    entries: [
      {
        identifier: "urn:air:zoraelandco.com:mcp:catalog",
        type: SERVER_CARD_MEDIA_TYPE,
        url: `${base}/mcp/server-card`,
      },
    ],
  };
}
