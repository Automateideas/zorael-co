import type { Metadata } from "next";
import Link from "next/link";
import { BUSINESS, SITE } from "@/lib/site";
import { JsonLd } from "@/components/seo/json-ld";
import { organizationSchema, breadcrumbSchema } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Contact",
  description: `Get in touch with ${SITE.name}. We'd love to hear from you.`,
  alternates: { canonical: "/contact" },
};

export default function ContactPage() {
  return (
    <>
      <JsonLd
        data={[
          organizationSchema(),
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Contact" },
          ]),
        ]}
      />

      <div className="container-zorael py-16 md:py-24">
        <header className="mx-auto max-w-2xl text-center">
          <h1 className="font-serif text-3xl tracking-tight md:text-4xl">
            Contact Us
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-charcoal/60">
            We&rsquo;d love to hear from you. Reach out for enquiries, support
            or anything else.
          </p>
        </header>

        <div className="mx-auto mt-14 grid max-w-3xl gap-12 md:grid-cols-2">
          <section>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
              Email
            </h2>
            <p className="mt-3">
              <a
                href="mailto:hello@zoraelandco.com"
                className="text-sm underline underline-offset-4 transition-colors hover:text-gold"
              >
                hello@zoraelandco.com
              </a>
            </p>
            <p className="mt-1 text-sm text-charcoal/55">
              We aim to respond within 24&ndash;48 hours.
            </p>
          </section>

          {BUSINESS.telephone && (
            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                Telephone
              </h2>
              <p className="mt-3">
                <a
                  href={`tel:${BUSINESS.telephone.replace(/\s+/g, "")}`}
                  className="text-sm underline underline-offset-4 transition-colors hover:text-gold"
                >
                  {BUSINESS.telephone}
                </a>
              </p>
            </section>
          )}

          {BUSINESS.address && (
            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                Address
              </h2>
              <address className="mt-3 text-sm not-italic leading-relaxed text-charcoal/70">
                {BUSINESS.address.streetAddress}
                <br />
                {BUSINESS.address.addressLocality}, {BUSINESS.address.addressRegion}{" "}
                {BUSINESS.address.postalCode}
              </address>
            </section>
          )}

          <section>
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
              Follow Us
            </h2>
            <ul className="mt-3 space-y-2 text-sm">
              <li>
                <a
                  href="https://www.instagram.com/zoraelandco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-gold"
                >
                  Instagram
                </a>
              </li>
              <li>
                <a
                  href="https://www.youtube.com/@zoraelandco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-gold"
                >
                  YouTube
                </a>
              </li>
              <li>
                <a
                  href="https://www.facebook.com/zoraelandco"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 transition-colors hover:text-gold"
                >
                  Facebook
                </a>
              </li>
            </ul>
          </section>

          <section className="md:col-span-2">
            <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
              Customer Support
            </h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-charcoal/60">
              For order enquiries, returns and product questions, please email us
              at{" "}
              <a
                href="mailto:hello@zoraelandco.com"
                className="underline underline-offset-4 transition-colors hover:text-gold"
              >
                hello@zoraelandco.com
              </a>{" "}
              with your order number and we&rsquo;ll assist you promptly.
            </p>
          </section>
        </div>

        <div className="mx-auto mt-16 max-w-2xl border-t border-zorael-border pt-10 text-center">
          <Link
            href="/"
            className="text-sm text-charcoal/50 underline underline-offset-4 transition-colors hover:text-charcoal"
          >
            &larr; Back to Home
          </Link>
        </div>
      </div>
    </>
  );
}
