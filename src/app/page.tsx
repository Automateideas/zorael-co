import { Hero } from "@/components/home/hero";
import { FeaturedCategories } from "@/components/home/featured-categories";
import { NewArrivals } from "@/components/home/new-arrivals";
import { EditorialBanner } from "@/components/home/editorial-banner";
import { FeatureSplit } from "@/components/home/feature-split";
import { BrandStory } from "@/components/home/brand-story";
import { TrustBar } from "@/components/home/trust-bar";
import { getSiteImages } from "@/lib/site-images";
import { getNewArrivals } from "@/lib/catalog";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationSchema, websiteSchema, itemListSchema } from "@/lib/seo";

export default async function Home() {
  const [siteImages, featured] = await Promise.all([
    getSiteImages(),
    getNewArrivals(6).catch(() => []),
  ]);

  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          websiteSchema(),
          ...(featured.length > 0 ? [itemListSchema(featured)] : []),
        ]}
      />
      <Hero images={siteImages.hero} />
      <FeaturedCategories
        images={{
          women: siteImages["category-women"],
          accessories: siteImages["category-accessories"],
          "brand-collection": siteImages["category-brand-collection"],
        }}
      />
      <NewArrivals image={siteImages["new-arrivals"][0]} />
      <EditorialBanner image={siteImages["editorial-banner"][0]} />
      <FeatureSplit
        eyebrow="Accessories"
        title="The finishing touch."
        copy="Warm gold, freshwater pearls, structured leather and considered detail. Our accessories are designed to be layered, carried and kept — quiet luxury for the everyday and the occasion alike."
        ctaLabel="Explore Accessories"
        ctaHref="/shop?category=accessories"
        image={siteImages["feature-accessories"][0]}
        alt="Gold necklace close-up"
      />
      <FeatureSplit
        eyebrow="Brand Collection"
        title="Curated edits for every story."
        copy="Signature pieces and seasonal edits, brought together with intention. Each collection is a considered chapter — designed to be discovered, worn and returned to."
        ctaLabel="Explore Collections"
        ctaHref="/shop?category=brand-collection"
        image={siteImages["feature-brand-collection"][0]}
        alt="Curated brand collection"
        reverse
      />
      <BrandStory />
      <TrustBar />
    </>
  );
}
