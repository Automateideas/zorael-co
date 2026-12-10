import { SITE } from "./site";
import { getCollections, getProduct, searchProducts } from "./catalog";
import { siteMarkdown } from "./site-markdown";
import type { Product } from "./types";

/**
 * A small, read-only MCP server over the public catalog, served statelessly at
 * /mcp (Streamable HTTP, JSON responses, no sessions or SSE stream). It exposes
 * only what the storefront already shows to anyone: no account, bag or order
 * data, so it needs no authentication.
 *
 * Keep the identity here in step with the Server Card (lib/server-card.ts).
 */

const base = SITE.url.replace(/\/+$/, "");

export const MCP_ENDPOINT = `${base}/mcp`;

export const MCP_SERVER_INFO = {
  /** Reverse-DNS, as Server Cards and the MCP Registry require. */
  name: "com.zoraelandco/catalog",
  title: `${SITE.name} Catalog`,
  version: "1.0.0",
  websiteUrl: base,
} as const;

/** Newest first. The first entry is offered when a client asks for another. */
export const MCP_PROTOCOL_VERSIONS = ["2025-11-25", "2025-06-18"] as const;

/** Exactly what `initialize` returns, and what the Server Card advertises. */
export const MCP_CAPABILITIES = {
  tools: { listChanged: false },
  resources: { subscribe: false, listChanged: false },
} as const;

const INSTRUCTIONS = `Read-only access to the ${SITE.name} catalog: search products, read a product's full details, and list collections. Prices are in the currency given on each product. To buy, send the customer to the product URL.`;

const TOOLS = [
  {
    name: "search_products",
    title: "Search products",
    description:
      "Search the ZORAEL & CO. catalog by keyword (name, category or description). Returns matching products with price, category and URL.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search term, e.g. 'silk saree' or 'gold necklace'.",
          minLength: 1,
          maxLength: 100,
        },
        limit: {
          type: "integer",
          description: "Maximum results to return (1–60). Defaults to 20.",
          minimum: 1,
          maximum: 60,
        },
      },
      required: ["query"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "get_product",
    title: "Get product",
    description:
      "Get full details for one product by its URL slug: price, sizes, colours, materials, care, shipping and images.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "Product URL slug, e.g. 'embroidered-silk-lehenga'.",
          pattern: "^[a-z0-9-]+$",
          maxLength: 200,
        },
      },
      required: ["slug"],
      additionalProperties: false,
    },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
  {
    name: "list_collections",
    title: "List collections",
    description: "List the curated collections with their URLs.",
    inputSchema: { type: "object", properties: {}, additionalProperties: false },
    annotations: { readOnlyHint: true, openWorldHint: false },
  },
] as const;

const RESOURCES = [
  {
    uri: `${base}/llms.txt`,
    name: "llms-txt",
    title: "Site summary",
    description:
      "Markdown summary of the site: pages, categories, products, collections and contact details.",
    mimeType: "text/markdown",
  },
] as const;

type JsonRpcId = string | number | null;
type JsonRpcRequest = {
  jsonrpc: "2.0";
  id?: JsonRpcId;
  method: string;
  params?: Record<string, unknown>;
};
type JsonRpcResponse =
  | { jsonrpc: "2.0"; id: JsonRpcId; result: unknown }
  | {
      jsonrpc: "2.0";
      id: JsonRpcId;
      error: { code: number; message: string; data?: unknown };
    };

class RpcError extends Error {
  constructor(
    readonly code: number,
    message: string,
  ) {
    super(message);
  }
}

const INVALID_PARAMS = -32602;

function summary(p: Product) {
  return {
    name: p.name,
    slug: p.slug,
    url: `${base}/shop/${p.slug}`,
    category: p.category,
    ...(p.subcategory ? { subcategory: p.subcategory } : {}),
    price: p.price,
    ...(p.compareAtPrice ? { compareAtPrice: p.compareAtPrice } : {}),
    currency: p.currency,
    ...(p.images[0] ? { image: absolute(p.images[0]) } : {}),
  };
}

function detail(p: Product) {
  const plain = p.description.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  return {
    ...summary(p),
    description: plain,
    images: p.images.map(absolute),
    ...(p.sizes?.length ? { sizes: p.sizes } : {}),
    ...(p.colors?.length ? { colors: p.colors } : {}),
    ...(p.materials?.length ? { materials: p.materials } : {}),
    ...(p.details?.length ? { details: p.details } : {}),
    ...(p.care?.length ? { care: p.care } : {}),
    ...(p.shipping?.length ? { shipping: p.shipping } : {}),
  };
}

function absolute(src: string) {
  return /^https?:\/\//i.test(src) ? src : `${base}${src.startsWith("/") ? "" : "/"}${src}`;
}

/** Tool results carry JSON both as text (for every client) and structured. */
function toolResult(data: Record<string, unknown>) {
  return {
    content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
    structuredContent: data,
  };
}

function stringArg(args: Record<string, unknown>, key: string): string {
  const v = args[key];
  if (typeof v !== "string" || !v.trim()) {
    throw new RpcError(INVALID_PARAMS, `'${key}' must be a non-empty string`);
  }
  return v.trim();
}

async function callTool(name: string, args: Record<string, unknown>) {
  switch (name) {
    case "search_products": {
      const query = stringArg(args, "query").slice(0, 100);
      const raw = args.limit;
      const limit =
        typeof raw === "number" && Number.isInteger(raw)
          ? Math.min(Math.max(raw, 1), 60)
          : 20;
      const found = await searchProducts(query);
      return toolResult({
        query,
        count: Math.min(found.length, limit),
        products: found.slice(0, limit).map(summary),
      });
    }
    case "get_product": {
      const slug = stringArg(args, "slug");
      if (!/^[a-z0-9-]{1,200}$/.test(slug)) {
        throw new RpcError(INVALID_PARAMS, "'slug' must be a product URL slug");
      }
      const product = await getProduct(slug);
      if (!product) {
        return {
          content: [{ type: "text", text: `No product found with slug '${slug}'.` }],
          isError: true,
        };
      }
      return toolResult({ product: detail(product) });
    }
    case "list_collections": {
      const collections = await getCollections();
      return toolResult({
        collections: collections.map((c) => ({
          name: c.name,
          slug: c.slug,
          url: `${base}/collections/${c.slug}`,
        })),
      });
    }
    default:
      throw new RpcError(INVALID_PARAMS, `Unknown tool: ${name}`);
  }
}

async function readResource(uri: string) {
  if (uri !== RESOURCES[0].uri) {
    throw new RpcError(-32002, `Resource not found: ${uri}`);
  }
  return {
    contents: [{ uri, mimeType: "text/markdown", text: await siteMarkdown() }],
  };
}

async function dispatch(req: JsonRpcRequest): Promise<unknown> {
  const params = req.params ?? {};
  switch (req.method) {
    case "initialize": {
      const asked = params.protocolVersion;
      const protocolVersion = MCP_PROTOCOL_VERSIONS.includes(
        asked as (typeof MCP_PROTOCOL_VERSIONS)[number],
      )
        ? asked
        : MCP_PROTOCOL_VERSIONS[0];
      return {
        protocolVersion,
        capabilities: MCP_CAPABILITIES,
        serverInfo: {
          name: MCP_SERVER_INFO.name,
          title: MCP_SERVER_INFO.title,
          version: MCP_SERVER_INFO.version,
          websiteUrl: MCP_SERVER_INFO.websiteUrl,
        },
        instructions: INSTRUCTIONS,
      };
    }
    case "ping":
      return {};
    case "tools/list":
      return { tools: TOOLS };
    case "tools/call": {
      const name = params.name;
      if (typeof name !== "string") {
        throw new RpcError(INVALID_PARAMS, "'name' is required");
      }
      const args =
        params.arguments && typeof params.arguments === "object"
          ? (params.arguments as Record<string, unknown>)
          : {};
      return callTool(name, args);
    }
    case "resources/list":
      return { resources: RESOURCES };
    case "resources/templates/list":
      return { resourceTemplates: [] };
    case "resources/read": {
      if (typeof params.uri !== "string") {
        throw new RpcError(INVALID_PARAMS, "'uri' is required");
      }
      return readResource(params.uri);
    }
    default:
      throw new RpcError(-32601, `Method not found: ${req.method}`);
  }
}

function isRequest(msg: unknown): msg is JsonRpcRequest {
  return (
    !!msg &&
    typeof msg === "object" &&
    (msg as JsonRpcRequest).jsonrpc === "2.0" &&
    typeof (msg as JsonRpcRequest).method === "string"
  );
}

/**
 * Handle one JSON-RPC message. Returns null for notifications, which get no
 * response body.
 */
export async function handleMcpMessage(msg: unknown): Promise<JsonRpcResponse | null> {
  if (!isRequest(msg)) {
    const id =
      msg && typeof msg === "object" && "id" in msg
        ? ((msg as { id: JsonRpcId }).id ?? null)
        : null;
    return { jsonrpc: "2.0", id, error: { code: -32600, message: "Invalid Request" } };
  }
  if (msg.id === undefined) return null; // notification, e.g. notifications/initialized

  try {
    return { jsonrpc: "2.0", id: msg.id, result: await dispatch(msg) };
  } catch (err) {
    if (err instanceof RpcError) {
      return { jsonrpc: "2.0", id: msg.id, error: { code: err.code, message: err.message } };
    }
    console.error("[mcp]", msg.method, err);
    return { jsonrpc: "2.0", id: msg.id, error: { code: -32603, message: "Internal error" } };
  }
}
