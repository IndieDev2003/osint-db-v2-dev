import { ArrowRight, ArrowUpRight, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ToolsDirectory from "@/components/tools/ToolsDirectory";
import { OSINT_TOOLS, TOOL_CATEGORIES } from "@/lib/osint/registry";
import { getCanonicalUrl, SITE_NAME } from "@/lib/seo";
import { buildBreadcrumbJsonLd } from "@/lib/seo-schema";

export const metadata: Metadata = {
  title: "Free OSINT Tools & Reconnaissance Suite",
  description:
    "Explore passive OSINT tools for domain intelligence, DNS and SPF/DMARC checks, RDAP/WHOIS lookups, IP analysis, SSL/TLS inspection, HTTP security headers, and analyst utilities.",
  alternates: {
    canonical: getCanonicalUrl("/tools"),
  },
  openGraph: {
    title: `OSINT Tools Suite | ${SITE_NAME}`,
    description:
      "Responsible, passive open-source intelligence tools for domain, DNS, IP, SSL/TLS, email, URL, and research analysis.",
    url: getCanonicalUrl("/tools"),
    siteName: SITE_NAME,
    type: "website",
  },
};

export default function PublicToolsPage() {
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "OSINT Tools", path: "/tools" },
  ]);

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <section className="mx-auto max-w-[1440px] px-5 pb-16 pt-16 md:px-10 md:pt-24">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2">
          <span className="size-2 rounded-full bg-[#91c83e]" />
          <span className="text-[10px] font-bold tracking-[0.16em] text-[#62665c]">
            RESPONSIBLE PASSIVE RECONNAISSANCE
          </span>
        </div>

        <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div>
            <h1 className="max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.055em] sm:text-6xl">
              OSINT Tools built for verifiable research.
            </h1>
            <p className="mt-5 max-w-2xl text-base leading-7 text-[#6d7067]">
              Inspect domains, DNS records, RDAP registration data, IP networks,
              TLS certificates, HTTP headers, URL redirects, and cryptographic
              hashes from one centralized toolkit.
            </p>
          </div>

          <Link
            href="/register"
            className="inline-flex shrink-0 items-center gap-3 rounded-full bg-[#c8fa65] px-6 py-3.5 text-sm font-bold text-[#171914] transition hover:bg-[#b5eb4f]"
          >
            Save results to cases
            <ArrowUpRight className="size-4" />
          </Link>
        </div>

        {/* Interactive Searchable Directory */}
        <div className="mt-12 rounded-[24px] border border-black/10 bg-white p-5 sm:p-8">
          <ToolsDirectory basePath="/tools" />
        </div>
      </section>

      {/* Server-rendered Category Index for Crawlability */}
      <section className="border-t border-black/10 bg-[#e9eddf] py-16">
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="mb-8 flex items-center gap-2 text-xs font-bold tracking-[0.16em] text-[#62665c]">
            <ShieldCheck className="size-4 text-[#779d32]" />
            TOOL INDEX BY CATEGORY
          </div>

          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {TOOL_CATEGORIES.map((category) => {
              const items = OSINT_TOOLS.filter(
                (t) => t.enabled && t.category === category,
              );
              if (items.length === 0) return null;
              return (
                <div
                  key={category}
                  className="rounded-2xl border border-black/10 bg-[#f7f7f2] p-6"
                >
                  <h2 className="text-base font-semibold">{category}</h2>
                  <ul className="mt-4 space-y-2.5">
                    {items.map((tool) => (
                      <li key={tool.slug}>
                        <Link
                          href={`/tools/${tool.slug}`}
                          className="group flex items-center justify-between text-sm text-[#45483e] hover:text-black"
                        >
                          <span>{tool.name}</span>
                          <ArrowRight className="size-3.5 text-[#779d32] transition group-hover:translate-x-0.5" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              );
            })}
          </div>
        </div>
      </section>
    </main>
  );
}
