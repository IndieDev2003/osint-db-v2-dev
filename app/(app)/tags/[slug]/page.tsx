import type { Metadata } from "next";
import Link from "next/link";
import BlogCard from "@/components/blog/BlogCard";
import { db } from "@/lib/config/db";
import { getCanonicalUrl, SITE_NAME } from "@/lib/seo";

export const dynamic = "force-dynamic";

type Props = {
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const decoded = decodeURIComponent(slug);
  const canonical = getCanonicalUrl(`/tags/${encodeURIComponent(decoded)}`);

  return {
    title: `#${decoded} — OSINT Research Articles`,
    description: `Explore published OSINT and cybersecurity research articles tagged with ${decoded} on ${SITE_NAME}.`,
    alternates: { canonical },
  };
}

export default async function TagArchivePage({ params }: Props) {
  const { slug } = await params;
  const tag = decodeURIComponent(slug);

  const blogs = await db
    .collection("blogs")
    .find({
      status: "published",
      tags: {
        $regex: new RegExp(
          `^${tag.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}$`,
          "i",
        ),
      },
    })
    .sort({ publishedAt: -1 })
    .limit(30)
    .toArray();

  const serialized = blogs.map((blog) => ({
    id: blog._id.toString(),
    title: String(blog.title ?? ""),
    slug: String(blog.slug ?? ""),
    description: String(blog.blogDescription ?? ""),
    tags: Array.isArray(blog.tags) ? blog.tags : [],
    coverImage: String(blog.coverImage ?? ""),
    authorName: String(blog.authorName ?? ""),
    publishedAt: blog.publishedAt
      ? new Date(blog.publishedAt).toISOString()
      : null,
    createdAt: blog.createdAt
      ? new Date(blog.createdAt).toISOString()
      : new Date().toISOString(),
  }));

  return (
    <main className="min-h-screen bg-[#f7f7f2] text-[#171914]">
      <section className="mx-auto max-w-[1440px] px-5 py-16 md:px-10 md:py-24">
        <div className="mb-6 flex items-center gap-2 text-xs text-[#6d7067]">
          <Link href="/" className="hover:text-black">
            Home
          </Link>
          <span>/</span>
          <Link href="/blogs" className="hover:text-black">
            Blogs
          </Link>
          <span>/</span>
          <span className="font-medium text-[#171914]">#{tag}</span>
        </div>

        <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl">
          Tag: #{tag}
        </h1>
        <p className="mt-3 text-sm text-[#62665c]">
          {serialized.length} published{" "}
          {serialized.length === 1 ? "article" : "articles"} tagged with #{tag}.
        </p>

        {serialized.length === 0 ? (
          <div className="mt-10 rounded-2xl border border-black/10 bg-white p-10 text-center text-sm text-[#62665c]">
            No published articles found for this tag.{" "}
            <Link href="/blogs" className="font-semibold underline">
              Browse all research articles
            </Link>
            .
          </div>
        ) : (
          <div className="mt-10 grid gap-7 sm:grid-cols-2 lg:grid-cols-3">
            {serialized.map((blog) => (
              <article
                key={blog.id}
                className="overflow-hidden rounded-[22px] border border-black/[0.06] bg-white p-2"
              >
                <BlogCard {...blog} />
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
