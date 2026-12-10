import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: `Terms and conditions for using ${SITE.name}.`,
  alternates: { canonical: "/terms" },
};

export default function TermsPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Terms & Conditions" },
          ]),
        ]}
      />

      <div className="container-zorael py-16 md:py-24">
        <article className="prose-zorael mx-auto max-w-2xl">
          <h1 className="font-serif text-3xl tracking-tight md:text-4xl">
            Terms &amp; Conditions
          </h1>
          <p className="mt-4 text-sm text-charcoal/55">
            Last updated: December 2026
          </p>

          <div className="mt-10 space-y-8 text-sm leading-relaxed text-charcoal/70">
            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                1. General
              </h2>
              <p className="mt-3">
                By accessing and using zoraelandco.com, you agree to be bound by
                these Terms &amp; Conditions. If you do not agree with any part
                of these terms, please do not use the website.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                2. Products &amp; Pricing
              </h2>
              <p className="mt-3">
                All products are subject to availability. Prices are listed in
                Indian Rupees (INR) and are inclusive of applicable taxes unless
                stated otherwise. {SITE.name} reserves the right to modify
                prices at any time without prior notice.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                3. Orders &amp; Payment
              </h2>
              <p className="mt-3">
                Placing an order constitutes an offer to purchase. We reserve the
                right to accept or decline any order. Payment is processed
                securely through our payment partners. Your financial details are
                never stored on our servers.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                4. Shipping &amp; Delivery
              </h2>
              <p className="mt-3">
                We offer complimentary delivery on every order. Delivery
                timelines vary by location and will be communicated at the time
                of purchase. {SITE.name} is not liable for delays caused by
                carriers or circumstances beyond our control.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                5. Returns &amp; Exchanges
              </h2>
              <p className="mt-3">
                We want you to be completely satisfied with your purchase.
                Unused, unworn items in their original packaging may be returned
                or exchanged within 14 days of delivery. Custom and sale items
                are final sale.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                6. Intellectual Property
              </h2>
              <p className="mt-3">
                All content on this website — including text, images, logos,
                graphics and design — is the property of {SITE.name} and is
                protected by applicable intellectual property laws. Reproduction
                without written permission is prohibited.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                7. Limitation of Liability
              </h2>
              <p className="mt-3">
                {SITE.name} shall not be liable for any indirect, incidental,
                special or consequential damages arising from your use of this
                website or purchase of products.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                8. Contact
              </h2>
              <p className="mt-3">
                For questions about these terms, please contact us at{" "}
                <a
                  href="mailto:hello@zoraelandco.com"
                  className="underline underline-offset-4 transition-colors hover:text-gold"
                >
                  hello@zoraelandco.com
                </a>
                .
              </p>
            </section>
          </div>

          <div className="mt-14 border-t border-zorael-border pt-10">
            <Link
              href="/"
              className="text-sm text-charcoal/50 underline underline-offset-4 transition-colors hover:text-charcoal"
            >
              &larr; Back to Home
            </Link>
          </div>
        </article>
      </div>
    </>
  );
}
