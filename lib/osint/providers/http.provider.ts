import {
  type DetectedTechnology,
  detectWebsiteTechnologies,
  type ExtractedHtmlMetadata,
  extractHtmlMetadata,
} from "@/lib/osint/client-tools";
import { type SafeFetchRedirectHop, safeFetch } from "@/lib/security/ssrf";

export interface SecurityHeaderAuditItem {
  header: string;
  present: boolean;
  value: string | null;
  recommendation: string;
}

export interface HttpInspectionResult {
  finalUrl: string;
  status: number;
  statusText: string;
  resolvedIps: string[];
  redirectChain: SafeFetchRedirectHop[];
  headers: Record<string, string>;
  securityHeaders: SecurityHeaderAuditItem[];
  securityScore: number;
  cookiesCount: number;
  cookieFlags: Array<{
    name: string;
    httpOnly: boolean;
    secure: boolean;
    sameSite: string | null;
  }>;
  technologies: DetectedTechnology[];
  metadata: ExtractedHtmlMetadata | null;
  robotsTxtPresent: boolean;
  robotsTxtSnippet: string | null;
  sitemapXmlPresent: boolean;
  truncatedBody: boolean;
}

const SECURITY_HEADER_CHECKS: Array<{
  header: string;
  recommendation: string;
}> = [
  {
    header: "strict-transport-security",
    recommendation: "Enforces HTTPS via HSTS.",
  },
  {
    header: "content-security-policy",
    recommendation: "Mitigates XSS and unauthorized script execution.",
  },
  {
    header: "x-frame-options",
    recommendation: "Protects against clickjacking framing.",
  },
  {
    header: "x-content-type-options",
    recommendation: "Prevents MIME type sniffing (nosniff).",
  },
  {
    header: "referrer-policy",
    recommendation: "Controls Referer header leakage on outbound requests.",
  },
  {
    header: "permissions-policy",
    recommendation: "Restricts browser APIs (camera, geolocation, mic).",
  },
];

function parseSetCookieFlags(setCookies: string[]) {
  return setCookies.map((cookie) => {
    const parts = cookie.split(";").map((p) => p.trim());
    const namePair = parts[0] ?? "";
    const name = namePair.split("=")[0] || "cookie";
    const lowerParts = parts.slice(1).map((p) => p.toLowerCase());
    const sameSitePart = parts
      .slice(1)
      .find((p) => p.toLowerCase().startsWith("samesite="));

    return {
      name,
      httpOnly: lowerParts.includes("httponly"),
      secure: lowerParts.includes("secure"),
      sameSite: sameSitePart ? (sameSitePart.split("=")[1] ?? null) : null,
    };
  });
}

export async function runHttpProvider(
  rawUrl: string,
  options: { includeDiscoveryFiles?: boolean } = {},
): Promise<HttpInspectionResult> {
  const res = await safeFetch(rawUrl, { timeoutMs: 8000, maxBytes: 1500000 });
  const contentType = (res.headers["content-type"] ?? "").toLowerCase();
  const isHtml =
    contentType.includes("text/html") ||
    contentType.includes("application/xhtml") ||
    res.bodyText.trimStart().startsWith("<");

  const securityHeaders: SecurityHeaderAuditItem[] = SECURITY_HEADER_CHECKS.map(
    ({ header, recommendation }) => ({
      header,
      present: Boolean(res.headers[header]),
      value: res.headers[header] ?? null,
      recommendation,
    }),
  );

  const securityScore = securityHeaders.filter((h) => h.present).length;
  const technologies = detectWebsiteTechnologies(
    isHtml ? res.bodyText : "",
    res.headers,
  );
  const metadata = isHtml
    ? extractHtmlMetadata(res.bodyText, res.finalUrl)
    : null;

  let robotsTxtPresent = false;
  let robotsTxtSnippet: string | null = null;
  let sitemapXmlPresent = false;

  if (options.includeDiscoveryFiles) {
    const origin = new URL(res.finalUrl).origin;
    const [robotsRes, sitemapRes] = await Promise.allSettled([
      safeFetch(`${origin}/robots.txt`, { timeoutMs: 4000, maxBytes: 128000 }),
      safeFetch(`${origin}/sitemap.xml`, {
        method: "HEAD",
        timeoutMs: 4000,
        maxBytes: 1024,
      }),
    ]);

    if (
      robotsRes.status === "fulfilled" &&
      robotsRes.value.status >= 200 &&
      robotsRes.value.status < 300
    ) {
      robotsTxtPresent = true;
      robotsTxtSnippet = robotsRes.value.bodyText.slice(0, 1200);
    }

    if (
      sitemapRes.status === "fulfilled" &&
      sitemapRes.value.status >= 200 &&
      sitemapRes.value.status < 300
    ) {
      sitemapXmlPresent = true;
    }
  }

  return {
    finalUrl: res.finalUrl,
    status: res.status,
    statusText: res.statusText,
    resolvedIps: res.resolvedIps,
    redirectChain: res.redirectChain,
    headers: res.headers,
    securityHeaders,
    securityScore,
    cookiesCount: res.setCookies.length,
    cookieFlags: parseSetCookieFlags(res.setCookies),
    technologies,
    metadata,
    robotsTxtPresent,
    robotsTxtSnippet,
    sitemapXmlPresent,
    truncatedBody: res.truncated,
  };
}
