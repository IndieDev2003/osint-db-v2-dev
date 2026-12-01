import sanitizeHtml from "sanitize-html";
import type { BlogDocument } from "@/lib/types/blog.types";
import BlogArticleActions from "./BlogArticleActions";

type Props = {
  blog: BlogDocument;
};

const SANITIZE_OPTIONS: sanitizeHtml.IOptions = {
  allowedTags: [
    ...sanitizeHtml.defaults.allowedTags,
    "h1",
    "h2",
    "h3",
    "h4",
    "h5",
    "h6",
    "img",
    "s",
    "u",
    "pre",
    "code",
    "span",
    "div",
    "label",
    "input",
    "table",
    "thead",
    "tbody",
    "tr",
    "th",
    "td",
  ],
  allowedAttributes: {
    ...sanitizeHtml.defaults.allowedAttributes,
    a: ["href", "name", "target", "rel"],
    img: ["src", "alt", "title", "width", "height", "class"],
    input: ["type", "checked", "disabled"],
    li: ["data-type", "data-checked"],
    ul: ["data-type"],
    code: ["class"],
    pre: ["class"],
    h1: ["style"],
    h2: ["style"],
    h3: ["style"],
    h4: ["style"],
    h5: ["style"],
    h6: ["style"],
    p: ["style"],
    th: ["colspan", "rowspan"],
    td: ["colspan", "rowspan"],
  },
  allowedSchemes: ["http", "https", "mailto"],
};

export default function BlogArticle({ blog }: Props) {
  const safeHtml = sanitizeHtml(blog.contentHtml, SANITIZE_OPTIONS);
  const date = blog.publishedAt || blog.createdAt;

  const readingTime = Math.max(
    1,
    Math.ceil(
      blog.contentHtml
        .replace(/<[^>]*>/g, " ")
        .split(/\s+/)
        .filter(Boolean).length / 200,
    ),
  );

  const formattedDate = date.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className="w-full bg-[#F7F7F2] text-[#171914]">
      {/* Article header */}
      <header className="px-5 pb-12 pt-10 sm:px-8 sm:pb-16 sm:pt-16 lg:pb-20">
        <div className="mx-auto max-w-5xl">
          {/* Category */}
          <div className="mb-8 flex items-center justify-center gap-3">
            <span className="h-2 w-2 rounded-full bg-[#B5ED55]" />

            <span className="text-[11px] font-semibold uppercase tracking-[0.2em] text-neutral-600">
              {blog.tags[0] || "Research"}
            </span>

            <span className="h-px w-8 bg-neutral-300" />

            <span className="text-[11px] font-medium uppercase tracking-[0.15em] text-neutral-400">
              OSINT Engine Journal
            </span>
          </div>

          {/* Title */}
          <h1 className="mx-auto max-w-5xl text-center text-[clamp(2.5rem,7vw,5.75rem)] font-semibold leading-[0.99] tracking-[-0.065em] [overflow-wrap:anywhere]">
            {blog.title}
          </h1>

          {/* Description */}
          {blog.blogDescription && (
            <p className="mx-auto mt-8 max-w-2xl text-center text-base leading-8 text-neutral-600 sm:text-lg sm:leading-9">
              {blog.blogDescription}
            </p>
          )}

          {/* Metadata */}
          <div className="mx-auto mt-9 flex max-w-3xl flex-wrap items-center justify-center gap-x-5 gap-y-3 text-xs text-neutral-500">
            <div className="flex items-center gap-2">
              <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8E9DF] text-xs font-semibold text-neutral-700">
                {blog.authorName?.charAt(0)?.toUpperCase() || "A"}
              </span>

              <span className="font-medium text-neutral-800">
                {blog.authorName}
              </span>
            </div>

            <span className="hidden h-1 w-1 rounded-full bg-neutral-300 sm:block" />

            <time dateTime={date.toISOString()}>{formattedDate}</time>

            <span className="hidden h-1 w-1 rounded-full bg-neutral-300 sm:block" />

            <span>{readingTime} min read</span>
          </div>

          {/* Article actions */}
          <div className="mt-8 flex justify-center">
            <BlogArticleActions />
          </div>
        </div>
      </header>

      {/* Cover image */}
      {blog.coverImage && (
        <section className="px-4 sm:px-8">
          <figure className="mx-auto max-w-6xl overflow-hidden rounded-[20px] border border-black/[0.06] bg-[#EAEAE3] sm:rounded-[28px]">
            <img
              src={blog.coverImage}
              alt={blog.title}
              loading="eager"
              fetchPriority="high"
              className="aspect-[16/10] max-h-[680px] w-full object-cover sm:aspect-[16/9]"
            />
          </figure>
        </section>
      )}

      {/* Article body */}
      <section className="px-5 pb-20 pt-14 sm:px-8 sm:pb-28 sm:pt-20">
        <div className="mx-auto  max-w-6xl ">
          {/* Main content */}
          <article className="min-w-0">
            <div
              className="
                blog-content
                w-full min-w-0
                break-words
                text-[16px] leading-[1.9] text-[#343630]
                sm:text-[17px] sm:leading-[1.95]

                [&_h1]:mb-6 [&_h1]:mt-12 [&_h1]:text-3xl
                [&_h1]:font-semibold [&_h1]:leading-tight
                [&_h1]:tracking-tight [&_h1]:text-[#171914]

                [&_h2]:mb-5 [&_h2]:mt-14 [&_h2]:text-2xl
                [&_h2]:font-semibold [&_h2]:leading-tight
                [&_h2]:tracking-tight [&_h2]:text-[#171914]
                sm:[&_h2]:text-3xl

                [&_h3]:mb-4 [&_h3]:mt-10 [&_h3]:text-xl
                [&_h3]:font-semibold [&_h3]:tracking-tight
                [&_h3]:text-[#171914]

                [&_p]:mb-6

                [&_a]:font-medium [&_a]:text-[#526E20]
                [&_a]:underline [&_a]:decoration-[#B5ED55]
                [&_a]:underline-offset-4

                [&_strong]:font-semibold [&_strong]:text-[#171914]

                [&_ul]:mb-7 [&_ul]:ml-6 [&_ul]:list-disc
                [&_ul]:space-y-2

                [&_ol]:mb-7 [&_ol]:ml-6 [&_ol]:list-decimal
                [&_ol]:space-y-2

                [&_li]:pl-1

                [&_blockquote]:my-10
                [&_blockquote]:border-l-4
                [&_blockquote]:border-[#B5ED55]
                [&_blockquote]:bg-[#EFEEE8]
                [&_blockquote]:px-6 [&_blockquote]:py-5
                [&_blockquote]:text-lg
                [&_blockquote]:italic
                [&_blockquote]:text-neutral-700

                [&_img]:my-10 [&_img]:h-auto
                [&_img]:max-w-full [&_img]:rounded-xl

                [&_hr]:my-12 [&_hr]:border-neutral-200

                [&_pre]:my-8 [&_pre]:max-w-full
                [&_pre]:overflow-x-auto [&_pre]:rounded-2xl
                [&_pre]:bg-[#191C17] [&_pre]:p-5
                [&_pre]:text-sm [&_pre]:leading-7
                [&_pre]:text-[#E8EDE1]

                [&_code]:rounded [&_code]:bg-[#EAEAE3]
                [&_code]:px-1.5 [&_code]:py-0.5
                [&_code]:font-mono [&_code]:text-[0.9em]
                [&_code]:text-[#39452A]

                [&_pre_code]:bg-transparent
                [&_pre_code]:p-0 [&_pre_code]:text-inherit

                [&_table]:my-8 [&_table]:w-full
                [&_table]:border-collapse [&_table]:text-sm

                [&_th]:border [&_th]:border-neutral-300
                [&_th]:bg-[#EAEAE3] [&_th]:p-3
                [&_th]:text-left [&_th]:font-semibold

                [&_td]:border [&_td]:border-neutral-300
                [&_td]:p-3

                [&_iframe]:my-8 [&_iframe]:max-w-full
              "
              dangerouslySetInnerHTML={{
                __html: safeHtml,
              }}
            />

            {/* Article footer */}
            {blog.tags.length > 0 && (
              <footer className="mt-16 border-t border-black/10 pt-8 sm:mt-20">
                <p className="mb-5 text-[10px] font-semibold uppercase tracking-[0.2em] text-neutral-400">
                  Filed under
                </p>

                <div className="flex flex-wrap gap-2">
                  {blog.tags.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-black/10 bg-white/60 px-4 py-2 text-xs font-medium text-neutral-700 transition-colors hover:border-[#B5ED55] hover:bg-[#EAF6D5]"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </footer>
            )}
          </article>
        </div>
      </section>
    </div>
  );
}
