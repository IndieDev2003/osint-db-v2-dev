
import type { Metadata } from "next";
import { headers } from "next/headers";
import { notFound } from "next/navigation";

import BlogArticle from "@/components/blog/BlogArticle";
// import Header from "@/components/landing/Header";
// import Footer from "@/components/landing/Footer";

import { auth } from "@/lib/auth";
import { getCanonicalUrl, SITE_NAME } from "@/lib/seo";
import { getBlogBySlug } from "@/lib/server/blog.server";

type Props = {
  params: Promise<{ slug: string }>;
};

async function getBlog(slug: string) {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  return getBlogBySlug(slug, session?.user?.id);
}

export async function generateMetadata({
  params,
}: Props): Promise<Metadata> {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) {
    return {
      title: "Article Not Found",
      robots: {
        index: false,
        follow: false,
      },
    };
  }

  const canonical = getCanonicalUrl(`/blogs/${blog.slug}`);
  const published = blog.status === "published";

  const title = blog.seoTitle || blog.title;
  const description =
    blog.seoDescription || blog.blogDescription;

  return {
    title,
    description,

    alternates: {
      canonical,
    },

    robots: published
      ? { index: true, follow: true }
      : { index: false, follow: false },

    openGraph: {
      type: "article",
      title,
      description,
      url: canonical,
      siteName: SITE_NAME,
      publishedTime: blog.publishedAt?.toISOString(),
      modifiedTime: blog.updatedAt.toISOString(),
      tags: blog.tags,
      ...(blog.coverImage
        ? { images: [blog.coverImage] }
        : {}),
    },

    twitter: {
      card: blog.coverImage
        ? "summary_large_image"
        : "summary",
      title,
      description,
      ...(blog.coverImage
        ? { images: [blog.coverImage] }
        : {}),
    },
  };
}

export default async function BlogDetailsPage({
  params,
}: Props) {
  const { slug } = await params;
  const blog = await getBlog(slug);

  if (!blog) notFound();

  const isPublished = blog.status === "published";
  const canonical = getCanonicalUrl(`/blogs/${blog.slug}`);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: blog.title,
    description:
      blog.seoDescription || blog.blogDescription,
    image: blog.coverImage
      ? [blog.coverImage]
      : undefined,
    datePublished: blog.publishedAt?.toISOString(),
    dateModified: blog.updatedAt.toISOString(),
    author: {
      "@type": "Person",
      name: blog.authorName,
    },
    publisher: {
      "@type": "Organization",
      name: SITE_NAME,
    },
    mainEntityOfPage: canonical,
    keywords: blog.tags.join(", "),
  };

  return (
    <main className="min-h-screen bg-[#F7F7F2] text-[#171914]">
      {!isPublished && (
        <div className="border-b border-amber-200 bg-amber-100 px-5 py-3 text-center text-sm font-medium text-amber-800">
          Private draft preview — this article is not publicly indexed.
        </div>
      )}

      {isPublished && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(
              /</g,
              "\\u003c"
            ),
          }}
        />
      )}

      {/* <Header /> */}

      {/* Article content */}
      <section className="px-5 pb-24 pt-10 sm:pt-16">
        <div className="mx-auto max-w-6xl">
          {/* Breadcrumb */}
          <div className="mb-12 flex items-center gap-3 text-sm text-neutral-500">
            <a
              href="/blogs"
              className="transition-colors hover:text-black"
            >
              Research
            </a>

            <span>/</span>

            <span className="max-w-[220px] truncate text-neutral-800">
              {blog.title}
            </span>
          </div>

          {/* Article */}
          <div className="mx-auto max-w-4xl">
            <BlogArticle blog={blog} />
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="px-5 pb-20">
        <div className="mx-auto max-w-6xl overflow-hidden rounded-[28px] bg-[#D1FA72] px-7 py-12 sm:px-12 sm:py-16">
          <div className="grid gap-8 md:grid-cols-[1fr_auto] md:items-end">
            <div className="max-w-2xl">
              <p className="mb-5 text-xs font-semibold uppercase tracking-[0.2em] text-neutral-700">
                Keep exploring
              </p>

              <h2 className="text-3xl font-semibold tracking-tight sm:text-5xl">
                Better intelligence starts with better research.
              </h2>

              <p className="mt-5 max-w-xl text-sm leading-7 text-neutral-700 sm:text-base">
                Explore more OSINT research, investigative
                methodologies, tools and cybersecurity insights.
              </p>
            </div>

            <a
              href="/blogs"
              className="inline-flex h-12 items-center justify-center gap-3 rounded-full bg-[#171914] px-6 text-sm font-medium text-white transition hover:bg-neutral-800"
            >
              Explore research
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </section>

      {/* <Footer /> */}
    </main>
  );
}
