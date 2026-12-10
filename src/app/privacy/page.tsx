import type { Metadata } from "next";
import Link from "next/link";
import { SITE } from "@/lib/site";
import { breadcrumbSchema } from "@/lib/seo";
import { JsonLd } from "@/components/seo/json-ld";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: `How ${SITE.name} collects, uses and protects your personal information.`,
  alternates: { canonical: "/privacy" },
};

export default function PrivacyPage() {
  return (
    <>
      <JsonLd
        data={[
          breadcrumbSchema([
            { name: "Home", url: "/" },
            { name: "Privacy Policy" },
          ]),
        ]}
      />

      <div className="container-zorael py-16 md:py-24">
        <article className="prose-zorael mx-auto max-w-2xl">
          <h1 className="font-serif text-3xl tracking-tight md:text-4xl">
            Privacy Policy
          </h1>
          <p className="mt-4 text-sm text-charcoal/55">
            Last updated: December 2026
          </p>

          <div className="mt-10 space-y-8 text-sm leading-relaxed text-charcoal/70">
            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                1. Information We Collect
              </h2>
              <p className="mt-3">
                We collect information you provide directly — your name, email
                address, shipping address and payment details when you place an
                order or create an account. We also collect usage data
                automatically, such as pages visited and device information, to
                improve our service.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                2. How We Use Your Information
              </h2>
              <p className="mt-3">
                Your information is used to process orders, communicate about
                your purchases, improve our website, and send marketing
                communications when you have opted in. We never sell your
                personal data to third parties.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                3. Data Security
              </h2>
              <p className="mt-3">
                We implement industry-standard security measures to protect your
                personal information. Payment processing is handled by our
                secure payment partners — we never store your card details on our
                servers.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                4. Cookies
              </h2>
              <p className="mt-3">
                We use essential cookies to keep your session and bag active, and
                analytics cookies to understand how visitors use the site. You
                can disable non-essential cookies in your browser settings.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                5. Your Rights
              </h2>
              <p className="mt-3">
                You may request access to, correction of, or deletion of your
                personal data at any time by emailing us. You may also
                unsubscribe from marketing emails using the link in any email we
                send.
              </p>
            </section>

            <section>
              <h2 className="text-xs font-medium uppercase tracking-[0.2em] text-charcoal/50">
                6. Contact
              </h2>
              <p className="mt-3">
                For privacy-related enquiries, contact us at{" "}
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
