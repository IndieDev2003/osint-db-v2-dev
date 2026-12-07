import { ArrowRight, CheckCircle2, Info, ShieldAlert } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolRunner from "@/components/tools/ToolRunner";
import {
  getRelatedTools,
  getToolBySlug,
  OSINT_TOOLS,
} from "@/lib/osint/registry";
import { getCanonicalUrl, SITE_NAME } from "@/lib/seo";
import {
  buildBreadcrumbJsonLd,
  buildFaqJsonLd,
  buildSoftwareAppJsonLd,
} from "@/lib/seo-schema";

type Props = {
  params: Promise<{ slug: string }>;
};

export function generateStaticParams() {
  return OSINT_TOOLS.filter((tool) => tool.enabled).map((tool) => ({
    slug: tool.slug,
  }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) {
    return {
      title: "Tool Not Found",
      robots: { index: false, follow: false },
    };
  }

  const canonical = getCanonicalUrl(`/tools/${tool.slug}`);

  return {
    title: tool.seoTitle,
    description: tool.seoDescription,
    alternates: { canonical },
    openGraph: {
      title: tool.seoTitle,
      description: tool.seoDescription,
      url: canonical,
      siteName: SITE_NAME,
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title: tool.seoTitle,
      description: tool.seoDescription,
    },
  };
}

export default async function PublicToolPage({ params }: Props) {
  const { slug } = await params;
  const tool = getToolBySlug(slug);

  if (!tool) notFound();

  const related = getRelatedTools(slug);
  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", path: "/" },
    { name: "OSINT Tools", path: "/tools" },
    { name: tool.name, path: `/tools/${tool.slug}` },
  ]);
  const appJsonLd = buildSoftwareAppJsonLd(tool);
  const faqJsonLd = tool.faqs.length > 0 ? buildFaqJsonLd(tool.faqs) : null;

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(breadcrumbJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(appJsonLd).replace(/</g, "\\u003c"),
        }}
      />
      {faqJsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(faqJsonLd).replace(/</g, "\\u003c"),
          }}
        />
      )}

      <div className="mx-auto max-w-6xl px-5 py-12 md:px-10 md:py-16">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-8 flex flex-wrap items-center gap-2 text-xs text-[#6d7067]"
        >
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <span>/</span>
          <Link href="/tools" className="hover:text-black">
            OSINT Tools
          </Link>
          <span>/</span>
          <span className="font-medium text-[#171914]">{tool.name}</span>
        </nav>

        {/* Interactive Runner */}
        <div className="space-y-4">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-5xl">
            {tool.name}
          </h1>
          <p className="max-w-3xl text-base leading-7 text-[#62665c]">
            {tool.seoDescription}
          </p>

          <div className="pt-4">
            <ToolRunner slug={tool.slug} />
          </div>
        </div>

        {/* Educational & Technical SEO Content */}
        <section className="mt-16 grid gap-6 md:grid-cols-2">
          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <h2 className="text-xl font-semibold">What this tool does</h2>
            <p className="mt-3 text-sm leading-7 text-[#5e6158]">
              {tool.whatItDoes}
            </p>
            <h3 className="mt-6 text-base font-semibold">How it works</h3>
            <p className="mt-2 text-sm leading-7 text-[#5e6158]">
              {tool.howItWorks}
            </p>
          </div>

          <div className="rounded-2xl border border-black/10 bg-white p-6">
            <h2 className="text-xl font-semibold">Supported inputs</h2>
            <ul className="mt-3 space-y-2 text-sm text-[#5e6158]">
              {tool.supportedInputs.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#779d32]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>

            <h3 className="mt-6 flex items-center gap-2 text-base font-semibold">
              <ShieldAlert className="size-4 text-amber-600" />
              Scope & Limitations
            </h3>
            <ul className="mt-2 space-y-2 text-sm text-[#5e6158]">
              {tool.limitations.map((item) => (
                <li key={item} className="flex items-start gap-2">
                  <Info className="mt-0.5 size-4 shrink-0 text-[#6d7067]" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Clearly-labeled Sample Output */}
        <section className="mt-10 rounded-2xl border border-black/10 bg-white p-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-lg font-semibold">
              Illustrative Sample Output
            </h2>
            <span className="rounded-full bg-[#eef5e5] px-3 py-1 text-[11px] font-bold text-[#628329]">
              SAMPLE DATA · INPUT: {tool.sampleInput}
            </span>
          </div>
          <pre className="mt-4 overflow-auto rounded-xl bg-[#171914] p-4 font-mono text-xs text-[#e6f7c1]">
            {JSON.stringify(tool.sampleOutput, null, 2)}
          </pre>
        </section>

        {/* FAQs */}
        {tool.faqs.length > 0 && (
          <section className="mt-12 space-y-4">
            <h2 className="text-2xl font-semibold">
              Frequently Asked Questions
            </h2>
            <div className="grid gap-4 md:grid-cols-2">
              {tool.faqs.map((faq) => (
                <div
                  key={faq.question}
                  className="rounded-2xl border border-black/10 bg-white p-6"
                >
                  <h3 className="font-semibold">{faq.question}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#5e6158]">
                    {faq.answer}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Related Tools & CTA */}
        {related.length > 0 && (
          <section className="mt-12 rounded-2xl border border-black/10 bg-[#e9eddf] p-6">
            <h2 className="text-lg font-semibold">Related OSINT Tools</h2>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              {related.map((item) => (
                <Link
                  key={item.slug}
                  href={`/tools/${item.slug}`}
                  className="flex items-center justify-between rounded-xl border border-black/10 bg-white p-4 text-sm font-medium transition hover:border-black/25"
                >
                  <span>{item.shortName}</span>
                  <ArrowRight className="size-4 text-[#779d32]" />
                </Link>
              ))}
            </div>
          </section>
        )}
      </div>
    </main>
  );
}
