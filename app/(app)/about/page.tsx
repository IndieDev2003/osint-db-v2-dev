import type { Metadata } from "next";
import Link from "next/link";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "About OSINT Engine & Responsible Intelligence Principles",
  description:
    "Learn about OSINT Engine, our mission to unify open-source intelligence workflows, and our commitment to lawful, passive, and verifiable research.",
  alternates: { canonical: getCanonicalUrl("/about") },
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <article className="mx-auto max-w-4xl space-y-8 px-5 py-16 md:px-10 md:py-24">
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#779d32]">
          ABOUT OSINT ENGINE
        </p>
        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Built for structured, responsible open-source intelligence.
        </h1>
        <p className="text-base leading-8 text-[#5e6158]">
          OSINT Engine is a unified Open Source Intelligence, digital
          investigation, threat intelligence, and cybersecurity publishing
          platform. It exists so researchers, analysts, and defenders do not
          have to juggle dozens of disconnected scripts, spreadsheets, and
          unverified browser tabs.
        </p>

        <section className="rounded-2xl border border-black/10 bg-white p-7">
          <h2 className="text-2xl font-semibold">
            Responsible OSINT Commitments
          </h2>
          <ul className="mt-4 list-disc space-y-2.5 pl-5 text-sm leading-7 text-[#5e6158]">
            <li>
              <strong>Public &amp; Authorized Sources Only:</strong> Tools query
              standard public infrastructure (DNS, RDAP, Certificate
              Transparency, public HTTP responses, and official public APIs).
            </li>
            <li>
              <strong>Provenance &amp; Uncertainty:</strong> Findings preserve
              collection timestamps, source attribution, and explicit
              disclaimers distinguishing technical format checks from verified
              attribution.
            </li>
            <li>
              <strong>Evidence Integrity:</strong> Uploaded evidence is hashed
              with SHA-256 and tracked via hash-chained audit logs without
              silently mutating original artifacts.
            </li>
            <li>
              <strong>Network Hardening:</strong> Server-side lookups block
              loopback, private RFC1918/ULA, link-local, and cloud metadata
              addresses to prevent SSRF abuse.
            </li>
          </ul>
        </section>

        <div className="flex flex-wrap gap-4 pt-2">
          <Link
            href="/tools"
            className="rounded-full bg-[#c8fa65] px-6 py-3 text-sm font-bold text-[#171914] hover:bg-[#b5eb4f]"
          >
            Try OSINT Tools
          </Link>
          <Link
            href="/blogs"
            className="rounded-full border border-black/15 px-6 py-3 text-sm font-semibold hover:bg-black/5"
          >
            Read Research Articles
          </Link>
        </div>
      </article>
    </main>
  );
}
