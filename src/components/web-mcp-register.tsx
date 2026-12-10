"use client";

import { useEffect } from "react";

type WebMcpTool = {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  annotations?: { readOnlyHint?: boolean };
  execute: (input: Record<string, unknown>) => Promise<unknown>;
};

type ModelContext = {
  registerTool: (
    tool: WebMcpTool,
    options?: { signal?: AbortSignal },
  ) => void | Promise<void>;
};

/**
 * The WebMCP spec exposes the API as `document.modelContext`; early builds
 * and some polyfills used `navigator.modelContext`. Support both.
 */
function getModelContext(): ModelContext | undefined {
  const fromDocument = (document as Document & { modelContext?: ModelContext })
    .modelContext;
  const fromNavigator = (navigator as Navigator & { modelContext?: ModelContext })
    .modelContext;
  const ctx = fromDocument ?? fromNavigator;
  return typeof ctx?.registerTool === "function" ? ctx : undefined;
}

const TOOLS: WebMcpTool[] = [
  {
    name: "search_products",
    description:
      "Search the ZORAEL & CO. product catalog by keyword. Returns matching products with name, price, category and URL.",
    inputSchema: {
      type: "object",
      properties: {
        query: {
          type: "string",
          description: "Search term, e.g. 'silk saree' or 'gold necklace'",
        },
      },
      required: ["query"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const q = encodeURIComponent(String(input.query ?? "").slice(0, 100));
      const res = await fetch(`/api/products?q=${q}`);
      if (!res.ok) return { error: "Could not fetch products" };
      return res.json();
    },
  },
  {
    name: "get_product",
    description:
      "Get full details for a single product by its URL slug, including price, sizes, colours, materials and images.",
    inputSchema: {
      type: "object",
      properties: {
        slug: {
          type: "string",
          description: "Product URL slug, e.g. 'embroidered-silk-lehenga'",
        },
      },
      required: ["slug"],
    },
    annotations: { readOnlyHint: true },
    execute: async (input) => {
      const slug = encodeURIComponent(String(input.slug ?? ""));
      const res = await fetch(`/api/products/${slug}`);
      if (!res.ok) return { error: "Product not found" };
      return res.json();
    },
  },
];

/**
 * Registers the catalog tools for in-browser agents. Read-only: nothing here
 * touches the bag, account or checkout. The header search form also declares
 * a tool through WebMCP's declarative form attributes, which needs no script.
 */
export function WebMcpRegister() {
  useEffect(() => {
    const controller = new AbortController();

    const register = () => {
      const ctx = getModelContext();
      if (!ctx) return false;
      for (const tool of TOOLS) {
        try {
          // `signal` unregisters on unmount, so a remount (React dev mode)
          // does not hit a duplicate-name error.
          void Promise.resolve(
            ctx.registerTool(tool, { signal: controller.signal }),
          ).catch(() => {});
        } catch {
          // An agent API that rejects one tool must not break the page.
        }
      }
      return true;
    };

    // A polyfill or extension may install the API only after `load`.
    if (!register()) {
      const onLoad = () => register();
      window.addEventListener("load", onLoad, { once: true, signal: controller.signal });
    }

    return () => controller.abort();
  }, []);

  return null;
}
