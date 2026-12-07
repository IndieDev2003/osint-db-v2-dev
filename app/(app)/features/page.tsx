import {
  ArrowUpRight,
  BookOpen,
  Clock3,
  FileSearch,
  Fingerprint,
  FolderKanban,
  Network,
  Radar,
  ShieldAlert,
  ShieldCheck,
} from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import { getCanonicalUrl, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Platform Features — OSINT Toolkit, Cases, Graph & Publishing",
  description:
    "Explore OSINT Engine capabilities: 15 passive reconnaissance tools, case management, SHA-256 chain of custody, ELK.js entity graphs, IOC tracking, and WordPress-style research publishing.",
  alternates: { canonical: getCanonicalUrl("/features") },
};

const MODULES = [
  {
    icon: Radar,
    title: "Integrated OSINT Toolkit",
    description:
      "Run domain, DNS, RDAP/WHOIS, IP, SSL/TLS, HTTP header, email, URL, username, crypto, phone, and file hash analysis without switching tabs.",
    href: "/tools",
    cta: "Explore OSINT Tools",
  },
  {
    icon: FolderKanban,
    title: "Investigation Case Management",
    description:
      "Organize investigations with priorities, statuses, tags, associated persons, reconnaissance snapshots, and chronological timelines.",
    href: "/dashboard/cases",
    cta: "Open Cases",
  },
  {
    icon: FileSearch,
    title: "Evidence & Chain of Custody",
    description:
      "Store evidence in Cloudflare R2 with SHA-256 digests, verification statuses, and hash-chained audit logs for tamper-evident custody tracking.",
    href: "/dashboard/cases",
    cta: "Manage Evidence",
  },
  {
    icon: Network,
    title: "ELK.js + React Flow Graph",
    description:
      "Visualize cases, persons, intelligence entities, explicit relationships, and evidence links with interactive filtering and JSON export.",
    href: "/dashboard/entities",
    cta: "Explore Entities",
  },
  {
    icon: ShieldAlert,
    title: "Threat Intelligence & IOCs",
    description:
      "Catalog IPs, domains, URLs, hashes, emails, and CVEs with TLP classifications, defanged display toggles, and STIX 2.1 JSON export.",
    href: "/dashboard/iocs",
    cta: "View IOC Repository",
  },
  {
    icon: BookOpen,
    title: "SEO-Ready Research Publishing",
    description:
      "Publish technical cybersecurity articles with a Tiptap rich-text editor, structured metadata, canonical tags, and dynamic sitemaps.",
    href: "/blogs",
    cta: "Read Research Blog",
  },
  {
    icon: Fingerprint,
    title: "Entity Intelligence",
    description:
      "Track 16 entity types with explicit relationship provenance (observed, analyst-confirmed, or AI-suggested) and one-click tool pivoting.",
    href: "/dashboard/entities",
    cta: "Open Entities",
  },
  {
    icon: Clock3,
    title: "Investigation Timelines",
    description:
      "Build chronological sequences of events with confidence levels and source attribution inside every investigation case.",
    href: "/dashboard/cases",
    cta: "Track Timelines",
  },
  {
    icon: ShieldCheck,
    title: "SSRF-Hardened Architecture",
    description:
      "Server-side reconnaissance enforces private IP, loopback, DNS rebinding, redirect, port, and response-size protections.",
    href: "/about",
    cta: "Security Principles",
  },
];

export default function FeaturesPage() {
  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <p className="text-[11px] font-bold tracking-[0.18em] text-[#779d32]">
          {SITE_NAME.toUpperCase()} PLATFORM
        </p>
        <h1 className="mt-4 max-w-3xl text-4xl font-semibold leading-[1.06] tracking-[-0.055em] sm:text-6xl">
          One modular workspace for every phase of OSINT research.
        </h1>
        <p className="mt-6 max-w-2xl text-base leading-8 text-[#62665c]">
          From initial passive domain reconnaissance to tamper-evident evidence
          custody, entity graphing, and public knowledge publishing, OSINT
          Engine brings disconnected workflows into one platform.
        </p>

        <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {MODULES.map((mod) => {
            const Icon = mod.icon;
            return (
              <div
                key={mod.title}
                className="flex flex-col justify-between rounded-[24px] border border-black/10 bg-white p-7"
              >
                <div>
                  <div className="flex size-11 items-center justify-center rounded-xl bg-[#eef5e5] text-[#6f9139]">
                    <Icon className="size-5" />
                  </div>
                  <h2 className="mt-6 text-xl font-semibold">{mod.title}</h2>
                  <p className="mt-3 text-sm leading-7 text-[#62665c]">
                    {mod.description}
                  </p>
                </div>
                <Link
                  href={mod.href}
                  className="mt-6 inline-flex items-center gap-1.5 text-sm font-semibold text-[#171914] hover:text-[#6f9139]"
                >
                  {mod.cta}
                  <ArrowUpRight className="size-4" />
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </main>
  );
}
