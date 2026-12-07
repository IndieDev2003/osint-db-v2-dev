import { ArrowRight, BookOpen, Compass, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "OSINT Learning Resources & Methodologies",
  description:
    "Curated guides, passive reconnaissance checklists, threat intelligence workflows, and practical OSINT tool references.",
  alternates: { canonical: getCanonicalUrl("/resources") },
};

const RESOURCE_GUIDES = [
  {
    title: "Domain & DNS Infrastructure Triage",
    summary:
      "Start with RDAP registration dates, inspect A/AAAA/MX/NS records, check SPF and DMARC mail policies, and review passive Certificate Transparency hostnames.",
    href: "/tools/domain-lookup",
    cta: "Launch Domain Lookup",
  },
  {
    title: "Safe Phishing URL Inspection",
    summary:
      "Defang suspicious indicators before sharing, inspect query tracking parameters, and trace HTTP redirect chains through an SSRF-hardened fetcher.",
    href: "/tools/url-analyzer",
    cta: "Launch URL Analyzer",
  },
  {
    title: "SSL/TLS Certificate Pivoting",
    summary:
      "Examine Subject Alternative Names (SANs), issuer chains, and SHA-256 fingerprints to understand shared hosting and certificate infrastructure.",
    href: "/tools/ssl-certificate-checker",
    cta: "Launch SSL/TLS Inspector",
  },
  {
    title: "Evidence Hashing & Custody Practices",
    summary:
      "Compute SHA-256 digests locally before upload, record source URLs, and maintain chronological custody audit entries for every investigative artifact.",
    href: "/tools/hash-generator",
    cta: "Launch Local Hasher",
  },
];

export default function ResourcesPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <section className="mx-auto max-w-6xl px-5 py-16 md:px-10 md:py-24">
        <div className="inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-1.5 text-xs font-bold tracking-widest text-[#62665c]">
          <Compass className="size-3.5 text-[#779d32]" />
          RESEARCH RESOURCES
        </div>
        <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl">
          Practical OSINT playbooks &amp; references.
        </h1>
        <p className="mt-4 max-w-2xl text-base leading-7 text-[#5e6158]">
          Step-by-step workflows for responsible domain intelligence, URL
          triage, evidence integrity, and threat indicator analysis.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {RESOURCE_GUIDES.map((guide) => (
            <div
              key={guide.title}
              className="flex flex-col justify-between rounded-2xl border border-black/10 bg-white p-7"
            >
              <div>
                <h2 className="text-xl font-semibold">{guide.title}</h2>
                <p className="mt-3 text-sm leading-7 text-[#5e6158]">
                  {guide.summary}
                </p>
              </div>
              <Link
                href={guide.href}
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#171914] hover:text-[#6f9139]"
              >
                {guide.cta}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <Link
            href="/blogs"
            className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#e9eddf] p-6 transition hover:border-black/25"
          >
            <div className="flex items-center gap-4">
              <BookOpen className="size-6 text-[#6f9139]" />
              <div>
                <p className="font-semibold">Community Research Blog</p>
                <p className="text-xs text-[#5e6158]">
                  Read published cybersecurity and OSINT write-ups.
                </p>
              </div>
            </div>
            <ArrowRight className="size-4" />
          </Link>

          <Link
            href="/tools"
            className="flex items-center justify-between rounded-2xl border border-black/10 bg-[#171914] p-6 text-white transition hover:bg-black"
          >
            <div className="flex items-center gap-4">
              <ShieldCheck className="size-6 text-[#c8fa65]" />
              <div>
                <p className="font-semibold">Full OSINT Toolkit (15 Tools)</p>
                <p className="text-xs text-white/60">
                  Run passive lookups directly in your browser.
                </p>
              </div>
            </div>
            <ArrowRight className="size-4 text-[#c8fa65]" />
          </Link>
        </div>
      </section>
    </main>
  );
}
