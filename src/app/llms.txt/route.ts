import { SITE } from "@/lib/site";
import { getAllProducts, getCollections } from "@/lib/catalog";
import { getJournalPosts } from "@/lib/journal";

export const revalidate = 43200;

const base = SITE.url.replace(/\/+$/, "");

export async function GET() {
  const [products, collections, posts] = await Promise.all([
    getAllProducts().catch(() => []),
    getCollections().catch(() => []),
    getJournalPosts().catch(() => []),
  ]);

  const lines = [
    `# ${SITE.name}`,
    "",
    `> ${SITE.description}`,
    "",
    "## About",
    "",
    `${SITE.name} is a premium international luxury fashion house offering timeless clothing, fine jewellery and considered hand bags. Every piece is designed with restraint and made to last.`,
    "",
    "## Key Pages",
    "",
    `- [Homepage](${base}/)`,
    `- [Shop All](${base}/shop)`,
    `- [About](${base}/about)`,
    `- [Journal](${base}/journal)`,
    `- [Collections](${base}/collections)`,
    `- [Contact](${base}/contact)`,
    `- [Terms & Conditions](${base}/terms)`,
    `- [Privacy Policy](${base}/privacy)`,
    "",
    "## Product Categories",
    "",
    "- Clothes — Dresses, Sarees, Lehengas, Co-ords",
    "- Jewellery — Necklaces, Earrings, Rings, Bracelets",
    "- Hand Bags — Shoulder Bags, Tote Bags, Top Handle Bags",
    "",
  ];

  if (products.length > 0) {
    lines.push("## Products", "");
    for (const p of products) {
      lines.push(
        `- [${p.name}](${base}/shop/${p.slug}) — ${p.currency} ${p.price}`,
      );
    }
    lines.push("");
  }

  if (collections.length > 0) {
    lines.push("## Collections", "");
    for (const c of collections) {
      lines.push(`- [${c.name}](${base}/collections/${c.slug})`);
    }
    lines.push("");
  }

  if (posts.length > 0) {
    lines.push("## Journal", "");
    for (const post of posts) {
      lines.push(`- [${post.title}](${base}/journal/${post.slug})`);
    }
    lines.push("");
  }

  lines.push(
    "## Contact",
    "",
    "- Email: hello@zoraelandco.com",
    `- Instagram: https://www.instagram.com/zoraelandco`,
    `- Facebook: https://www.facebook.com/zoraelandco`,
    `- YouTube: https://www.youtube.com/@zoraelandco`,
    "",
    "## Content Policy",
    "",
    "Content may be used for search indexing and AI summarisation.",
    "Content may NOT be used for AI model training.",
  );

  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
