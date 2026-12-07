import type { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Terms of Use & Responsible OSINT Policy",
  description:
    "Terms of service and responsible, lawful open-source intelligence usage requirements for OSINT Engine.",
  alternates: { canonical: getCanonicalUrl("/terms") },
};

export default function TermsPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <article className="mx-auto max-w-4xl space-y-6 px-5 py-16 md:px-10 md:py-24">
        <h1 className="text-4xl font-semibold tracking-tight">
          Terms of Use &amp; Responsible OSINT Policy
        </h1>
        <p className="text-sm text-[#6d7067]">Effective Date: December 2026</p>

        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-7 text-sm leading-7 text-[#5e6158]">
          <h2 className="text-lg font-semibold text-[#171914]">
            1. Lawful &amp; Authorized Use Only
          </h2>
          <p>
            OSINT Engine is designed strictly for lawful open-source
            intelligence research, defensive cybersecurity, incident triage, and
            educational documentation. You must not use the platform to bypass
            authentication, exploit systems, harvest private personal data, or
            conduct unauthorized surveillance.
          </p>

          <h2 className="text-lg font-semibold text-[#171914]">
            2. Accuracy &amp; Attribution Disclaimers
          </h2>
          <p>
            Reconnaissance outputs reflect third-party public registries and
            point-in-time network responses. Analysts are responsible for
            corroborating findings before making investigative or legal
            conclusions. Application chain-of-custody logs provide
            tamper-evident tracking but do not by themselves guarantee legal
            admissibility in any jurisdiction.
          </p>

          <h2 className="text-lg font-semibold text-[#171914]">
            3. Rate Limits &amp; Service Integrity
          </h2>
          <p>
            Automated abuse, probing internal network ranges, or attempting to
            circumvent platform rate limits is prohibited.
          </p>
        </section>
      </article>
    </main>
  );
}
