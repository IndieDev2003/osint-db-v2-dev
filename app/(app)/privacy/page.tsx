import type { Metadata } from "next";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How OSINT Engine handles account information, investigation data isolation, evidence storage, and public research content.",
  alternates: { canonical: getCanonicalUrl("/privacy") },
};

export default function PrivacyPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <article className="mx-auto max-w-4xl space-y-6 px-5 py-16 md:px-10 md:py-24">
        <h1 className="text-4xl font-semibold tracking-tight">
          Privacy Policy
        </h1>
        <p className="text-sm text-[#6d7067]">Effective Date: December 2026</p>

        <section className="space-y-4 rounded-2xl border border-black/10 bg-white p-7 text-sm leading-7 text-[#5e6158]">
          <h2 className="text-lg font-semibold text-[#171914]">
            1. Account &amp; Authentication Data
          </h2>
          <p>
            When you register for OSINT Engine, we store your name, email
            address, verification status, and encrypted session metadata solely
            to authenticate access and deliver transactional verification and
            password reset emails.
          </p>

          <h2 className="text-lg font-semibold text-[#171914]">
            2. Private Investigation Isolation
          </h2>
          <p>
            Cases, persons, entities, IOCs, timelines, and uploaded evidence are
            scoped to the creating user and authorized workspace boundaries.
            Private investigation records are never exposed to public pages or
            search engine indexes.
          </p>

          <h2 className="text-lg font-semibold text-[#171914]">
            3. OSINT Tool Executions
          </h2>
          <p>
            Client-side utilities (such as local file hashing, Base64, JWT
            decoding, CIDR math, and phone/wallet format checks) run inside your
            browser without transmitting payloads to our servers. Server-side
            lookups query public DNS, RDAP, Certificate Transparency, or
            user-specified public HTTP/TLS endpoints.
          </p>

          <h2 className="text-lg font-semibold text-[#171914]">
            4. Public Research Articles
          </h2>
          <p>
            Articles you explicitly publish to the public knowledge hub, along
            with your public author display name, are publicly accessible and
            indexed by search engines. Draft articles remain private to you.
          </p>
        </section>
      </article>
    </main>
  );
}
