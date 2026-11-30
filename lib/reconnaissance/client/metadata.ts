import type { WebsiteMetadata } from "../shared/types";

export function extractMetadata(
  html: string,
  baseUrl: string,
): WebsiteMetadata {
  const document = new DOMParser().parseFromString(html, "text/html");

  const getMeta = (name: string) =>
    document
      .querySelector(`meta[name="${name}"], meta[property="${name}"]`)
      ?.getAttribute("content") ?? null;

  const openGraph: Record<string, string> = {};

  document.querySelectorAll('meta[property^="og:"]').forEach((element) => {
    const property = element.getAttribute("property");
    const content = element.getAttribute("content");

    if (property && content) {
      openGraph[property] = content;
    }
  });

  const favicon = document
    .querySelector<HTMLLinkElement>('link[rel~="icon"]')
    ?.getAttribute("href");

  let canonical: string | null = null;

  try {
    const canonicalHref = document
      .querySelector<HTMLLinkElement>('link[rel="canonical"]')
      ?.getAttribute("href");

    canonical = canonicalHref ? new URL(canonicalHref, baseUrl).href : null;
  } catch {
    canonical = null;
  }

  return {
    title: document.title || null,
    description: getMeta("description"),
    canonical,
    language: document.documentElement.lang || null,
    generator: getMeta("generator"),
    favicon: favicon ? new URL(favicon, baseUrl).href : null,
    openGraph,
  };
}
