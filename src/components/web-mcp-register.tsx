"use client";

import { useEffect } from "react";

export function WebMcpRegister() {
  useEffect(() => {
    const nav = navigator as Navigator & {
      modelContext?: {
        registerTool: (tool: {
          name: string;
          description: string;
          inputSchema: Record<string, unknown>;
          execute: (input: Record<string, unknown>) => Promise<unknown>;
        }) => void;
      };
    };

    if (!nav.modelContext?.registerTool) return;

    nav.modelContext.registerTool({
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
      execute: async (input) => {
        const q = encodeURIComponent(String(input.query ?? ""));
        const res = await fetch(`/api/products?q=${q}`);
        if (!res.ok) return { error: "Could not fetch products" };
        return res.json();
      },
    });

    nav.modelContext.registerTool({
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
      execute: async (input) => {
        const slug = encodeURIComponent(String(input.slug ?? ""));
        const res = await fetch(`/api/products/${slug}`);
        if (!res.ok) return { error: "Product not found" };
        return res.json();
      },
    });
  }, []);

  return null;
}
