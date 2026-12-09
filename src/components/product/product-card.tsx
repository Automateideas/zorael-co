"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Product } from "@/lib/types";
import { cn } from "@/lib/utils";
import { Price } from "./price";
import { Media } from "@/components/media";
import { WishlistButton } from "./wishlist-button";

export function ProductCard({
  product,
  priority = false,
  sizes,
  outOfStock = false,
}: {
  product: Product;
  priority?: boolean;
  sizes?: string;
  /** When true, shows an "Out of Stock" badge over the image. */
  outOfStock?: boolean;
}) {
  const images = product.images.length ? product.images : [""];
  const count = images.length;
  // `index` is the image asked for; `shown` is the one on screen. The current
  // image stays visible until the next one has actually loaded, so stepping
  // through never flashes an empty card.
  const [index, setIndex] = useState(0);
  const [shown, setShown] = useState(0);
  // Images mounted so far. They stay mounted, so stepping back is instant.
  const [mounted, setMounted] = useState<number[]>([0]);
  const [loaded, setLoaded] = useState<number[]>([]);

  const mount = (...idx: number[]) =>
    setMounted((prev) => {
      const add = idx.filter((i) => i >= 0 && i < count && !prev.includes(i));
      return add.length ? [...prev, ...add] : prev;
    });

  /** Warm the next image as soon as the visitor shows intent. */
  const preload = () => {
    if (count > 1) mount(index + 1);
  };

  const step = (e: React.MouseEvent, dir: number) => {
    e.preventDefault();
    const next = Math.max(0, Math.min(index + dir, count - 1));
    if (next === index) return;
    setIndex(next);
    mount(next, next + dir);
    if (loaded.includes(next)) setShown(next);
  };

  const onSettled = (i: number) => {
    setLoaded((prev) => (prev.includes(i) ? prev : [...prev, i]));
    if (i === index) setShown(i);
  };

  const imageSizes = sizes ?? "(max-width:640px) 50vw, (max-width:1024px) 33vw, 20vw";

  return (
    <article className="group">
      <div
        className="relative aspect-[4/5] overflow-hidden rounded-md bg-cream"
        onPointerEnter={preload}
        onFocus={preload}
      >
        {mounted.map((i) => (
          <div
            key={i}
            aria-hidden={i !== shown}
            className={cn(
              "absolute inset-0 transition-opacity duration-300 ease-out motion-reduce:transition-none",
              i === shown ? "opacity-100" : "opacity-0",
            )}
          >
            <Media
              src={images[i]}
              alt={i === shown ? product.name : ""}
              label={product.name}
              priority={priority && i === 0}
              sizes={imageSizes}
              className="h-full w-full"
              imgClassName="transition-opacity duration-500 ease-out group-hover:opacity-90"
              onSettled={() => onSettled(i)}
            />
          </div>
        ))}

        {/* Click target — kept out of the button stack so controls stay valid. */}
        <Link
          href={`/shop/${product.slug}`}
          aria-label={product.name}
          className="absolute inset-0"
        />

        {count > 1 && (
          <>
            {index > 0 && (
              <button
                type="button"
                onClick={(e) => step(e, -1)}
                aria-label="Previous image"
                className={arrowClass("left-2")}
              >
                <ChevronLeft className="size-4" strokeWidth={1.5} />
              </button>
            )}
            {index < count - 1 && (
              <button
                type="button"
                onClick={(e) => step(e, 1)}
                aria-label="Next image"
                className={arrowClass("right-2")}
              >
                <ChevronRight className="size-4" strokeWidth={1.5} />
              </button>
            )}
          </>
        )}

        <div className="absolute right-2.5 top-2.5 z-10">
          <WishlistButton productId={product.id} size="sm" />
        </div>
        {outOfStock ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-charcoal/80 px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-ivory">
            Out of Stock
          </span>
        ) : product.isNew ? (
          <span className="absolute left-2.5 top-2.5 z-10 rounded-full bg-white px-2.5 py-1 text-[0.6rem] font-medium uppercase tracking-[0.14em] text-charcoal">
            New
          </span>
        ) : null}
        {outOfStock && <div className="pointer-events-none absolute inset-0 bg-ivory/30" />}
      </div>

      <div className="mt-3 flex items-start justify-between gap-3">
        <div>
          <h3 className="text-sm text-charcoal transition-colors group-hover:text-muted-gold">
            <Link href={`/shop/${product.slug}`}>{product.name}</Link>
          </h3>
          <Price
            price={product.price}
            compareAt={product.compareAtPrice}
            currency={product.currency}
            size="sm"
            className="mt-1"
          />
        </div>
      </div>
    </article>
  );
}

/** Hidden until hover on pointer devices; always visible on touch. */
function arrowClass(side: string) {
  return cn(
    "absolute top-1/2 z-10 flex size-8 -translate-y-1/2 items-center justify-center",
    "rounded-full bg-ivory/90 text-charcoal transition-opacity duration-300 hover:bg-ivory",
    "sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-within:opacity-100",
    side,
  );
}
