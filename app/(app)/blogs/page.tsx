
import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowDown,
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  Search,
  ShieldCheck,
} from "lucide-react";

import BlogCard from "@/components/blog/BlogCard";
// import Header from "@/components/landing/Header";
// import Footer from "@/components/landing/Footer";

import { SITE_URL } from "@/lib/seo";
import { getPublishedBlogs } from "@/lib/server/blog.server";

export const metadata: Metadata = {
  title: "OSINT Research & Cybersecurity Insights | OSINT Engine",
  description:
    "Explore OSINT investigations, open-source intelligence methodologies, digital forensics, threat intelligence and cybersecurity research.",
  alternates: {
    canonical: `${SITE_URL}/blogs`,
  },
  openGraph: {
    title: "OSINT Research & Cybersecurity Insights | OSINT Engine",
    description:
      "Discover research, practical OSINT methodologies and cybersecurity insights from the OSINT community.",
    url: `${SITE_URL}/blogs`,
    siteName: "OSINT Engine",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "OSINT Research & Cybersecurity Insights",
    description:
      "Research, investigations and knowledge from the OSINT community.",
  },
};

export const dynamic = "force-dynamic";

export default async function BlogsPage() {
  const blogs = await getPublishedBlogs();

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#191b16]">
      {/* <Header /> */}

      {/* Hero */}
      <section className="relative overflow-hidden bg-[#f7f7f2]">
        <div className="mx-auto max-w-[1440px] px-5 pb-20 pt-24 md:px-10 md:pb-28 md:pt-32">
          <div className="grid items-end gap-12 lg:grid-cols-2">
            <div>
              <div className="mb-8 inline-flex items-center gap-2 rounded-full border border-black/10 px-4 py-2">
                <span className="size-2 rounded-full bg-[#91c83e]" />
                <span className="text-[10px] font-bold tracking-[0.17em] text-[#65695e]">
                  OSINT ENGINE KNOWLEDGE HUB
                </span>
              </div>

              <h1 className="max-w-3xl text-5xl font-semibold leading-[1.05] tracking-[-0.065em] sm:text-6xl md:text-7xl lg:text-[84px]">
                Research.
                <br />
                Discover.
                <br />
                <span className="relative inline-block">
                  <span className="relative z-10">Understand.</span>
                  <span className="absolute bottom-1 left-0 -z-0 h-4 w-full bg-[#c8fa65] md:h-6" />
                </span>
              </h1>
            </div>

            <div className="pb-2 lg:justify-self-end">
              <p className="max-w-lg text-base leading-8 text-[#777a70] md:text-lg">
                Explore the world of open-source intelligence.
                Discover investigative methodologies, digital
                reconnaissance techniques, cybersecurity research
                and practical insights from the OSINT community.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="#articles"
                  className="inline-flex items-center gap-3 rounded-full bg-[#c8fa65] px-6 py-4 text-sm font-bold text-[#171914] transition hover:bg-[#b6ed4f]"
                >
                  Explore articles
                  <ArrowDown size={17} />
                </Link>

                <Link
                  href="/register"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#34372e] transition hover:text-[#78943e]"
                >
                  Join the community
                  <ArrowUpRight size={16} />
                </Link>
              </div>
            </div>
          </div>

          <div className="mt-20 border-t border-black/10 pt-7">
            <div className="flex flex-wrap items-center justify-between gap-5">
              <p className="text-[10px] font-bold tracking-[0.18em] text-[#999b91]">
                EXPLORE THE KNOWLEDGE HUB
              </p>

              <div className="flex flex-wrap gap-x-8 gap-y-3">
                {[
                  "OSINT",
                  "RECONNAISSANCE",
                  "CYBERSECURITY",
                  "DIGITAL FORENSICS",
                  "THREAT INTELLIGENCE",
                ].map((category) => (
                  <span
                    key={category}
                    className="text-[10px] font-bold tracking-wider text-[#62665b]"
                  >
                    {category}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Research introduction */}
      <section className="bg-[#171914] py-20 text-white md:py-24">
        <div className="mx-auto grid max-w-[1440px] gap-10 px-5 md:px-10 lg:grid-cols-2 lg:items-end">
          <div>
            <p className="mb-6 flex items-center gap-3 text-[10px] font-bold tracking-[0.18em] text-[#c8fa65]">
              <span className="size-2 rounded-full bg-[#c8fa65]" />
              KNOWLEDGE THROUGH RESEARCH
            </p>

            <h2 className="max-w-2xl text-4xl font-semibold leading-[1.1] tracking-[-0.055em] md:text-6xl">
              Better research begins with better questions.
            </h2>
          </div>

          <p className="max-w-lg text-sm leading-8 text-white/50 lg:justify-self-end">
            Intelligence is not just about collecting information.
            It is about understanding context, validating sources,
            identifying connections and documenting findings.
            Our knowledge hub brings these ideas together.
          </p>
        </div>
      </section>

      {/* Articles */}
      <section
        id="articles"
        className="bg-[#f7f7f2] py-24 md:py-32"
      >
        <div className="mx-auto max-w-[1440px] px-5 md:px-10">
          <div className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <div>
              <p className="mb-5 text-[10px] font-bold tracking-[0.18em] text-[#829e4e]">
                THE LATEST RESEARCH
              </p>

              <h2 className="text-4xl font-semibold tracking-[-0.06em] md:text-6xl">
                Ideas worth investigating.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-[#85877d]">
                Explore articles, technical guides, research and
                perspectives from the OSINT community.
              </p>
            </div>

            <div className="flex items-center gap-2 text-xs font-medium text-[#85877d]">
              <BookOpen size={16} />
              {blogs.length} published {blogs.length === 1 ? "article" : "articles"}
            </div>
          </div>

          {blogs.length > 0 ? (
            <div className="mt-14 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
              {blogs.map((blog) => (
                <article
                  key={blog.id}
                  className="group overflow-hidden rounded-[22px] border border-black/[0.06] bg-white p-2 transition duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-black/[0.05]"
                >
                  <BlogCard {...blog} />
                </article>
              ))}
            </div>
          ) : (
            <div className="mt-14 rounded-[28px] border border-black/10 bg-white px-6 py-20 text-center">
              <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[#eef5e5] text-[#78943e]">
                <Search size={24} />
              </div>

              <h3 className="mt-6 text-2xl font-semibold tracking-tight">
                No articles published yet.
              </h3>

              <p className="mx-auto mt-3 max-w-md text-sm leading-7 text-[#85877d]">
                We're preparing research, tutorials and insights.
                Check back soon for new articles from the OSINT community.
              </p>

              <Link
                href="/"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#c8fa65] px-6 py-3 text-sm font-bold text-[#171914]"
              >
                Back to homepage
                <ArrowRight size={16} />
              </Link>
            </div>
          )}
        </div>
      </section>

      {/* Author CTA */}
      <section className="bg-[#e9eddf] px-5 py-24 md:px-10 md:py-28">
        <div className="mx-auto max-w-[1440px]">
          <div className="grid items-center gap-10 md:grid-cols-2">
            <div>
              <div className="mb-6 flex size-12 items-center justify-center rounded-2xl bg-[#c8fa65]">
                <ShieldCheck size={23} />
              </div>

              <p className="text-[10px] font-bold tracking-[0.18em] text-[#829e4e]">
                CONTRIBUTE TO THE COMMUNITY
              </p>

              <h2 className="mt-5 max-w-xl text-4xl font-semibold leading-[1.1] tracking-[-0.06em] md:text-6xl">
                Have something worth sharing?
              </h2>
            </div>

            <div>
              <p className="text-sm leading-8 text-[#777b70]">
                Share your OSINT research, investigative methodologies,
                cybersecurity knowledge and technical discoveries.
                Help others learn through responsible and well-documented
                research.
              </p>

              <Link
                href="/register"
                className="mt-8 inline-flex items-center gap-3 rounded-full bg-[#171914] px-7 py-4 text-sm font-bold text-white transition hover:bg-black"
              >
                Become a contributor
                <ArrowUpRight size={17} />
              </Link>

              <p className="mt-4 text-xs text-[#92958b]">
                Registration and account verification may be required
                before publishing.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Newsletter-style final CTA */}
      <section className="bg-[#f7f7f2] px-5 py-24 md:px-10">
        <div className="mx-auto max-w-[1440px] rounded-[28px] bg-[#c8fa65] px-7 py-16 text-center md:px-16 md:py-24">
          <p className="text-[10px] font-bold tracking-[0.2em] text-black/50">
            OSINT ENGINE
          </p>

          <h2 className="mx-auto mt-6 max-w-3xl text-4xl font-semibold leading-[1.08] tracking-[-0.06em] md:text-6xl">
            Turn knowledge into actionable intelligence.
          </h2>

          <p className="mx-auto mt-6 max-w-xl text-sm leading-7 text-black/60">
            Research, investigate and organize your findings
            with one centralized OSINT workspace.
          </p>

          <Link
            href="/register"
            className="mt-9 inline-flex items-center gap-3 rounded-full bg-[#171914] px-7 py-4 text-sm font-bold text-white transition hover:bg-black"
          >
            Explore OSINT Engine
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>

      {/* <Footer /> */}
    </main>
  );
}
