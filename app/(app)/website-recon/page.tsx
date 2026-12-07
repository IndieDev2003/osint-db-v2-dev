import { ArrowRight } from "lucide-react";
import type { Metadata } from "next";
import Link from "next/link";
import ReconScanner from "@/components/reconnaissance/ReconScanner";
import { getCanonicalUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Website Reconnaissance Scanner",
  description:
    "Discover website technologies, DNS records, metadata, and publicly accessible robots.txt information.",
  alternates: {
    canonical: getCanonicalUrl("/website-recon"),
  },
};

export default function WebsiteReconPage() {
  return (
    <div className="container mx-auto space-y-6 px-5 py-8">
      <div className="flex flex-col justify-between gap-4 rounded-2xl border bg-muted/30 p-5 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold">Website Reconnaissance</h1>
          <p className="text-muted-foreground">
            Discover website technologies, DNS records, metadata, and publicly
            accessible information.
          </p>
        </div>
        <Link
          href="/tools"
          className="inline-flex items-center gap-2 rounded-full bg-[#c8fa65] px-5 py-2.5 text-sm font-bold text-[#171914] hover:bg-[#b5eb4f]"
        >
          Explore Full OSINT Toolkit
          <ArrowRight className="size-4" />
        </Link>
      </div>

      <ReconScanner />
    </div>
  );
}
