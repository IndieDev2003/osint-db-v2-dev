export interface ParsedSpf {
  present: boolean;
  raw: string | null;
  mechanisms: string[];
  includes: string[];
  allQualifier: string | null;
  warnings: string[];
}

export interface ParsedDmarc {
  present: boolean;
  raw: string | null;
  policy: string | null;
  subdomainPolicy: string | null;
  percentage: number | null;
  rua: string[];
  ruf: string[];
  warnings: string[];
}

export function parseSpfRecord(txtRecords: string[]): ParsedSpf {
  const spfRecords = txtRecords.filter((entry) =>
    entry.toLowerCase().startsWith("v=spf1"),
  );
  if (spfRecords.length === 0) {
    return {
      present: false,
      raw: null,
      mechanisms: [],
      includes: [],
      allQualifier: null,
      warnings: ["No SPF (v=spf1) TXT record found."],
    };
  }

  const raw = spfRecords[0];
  const tokens = raw.split(/\s+/).filter(Boolean);
  const mechanisms = tokens.slice(1);
  const includes = mechanisms
    .filter((m) => m.toLowerCase().startsWith("include:"))
    .map((m) => m.slice("include:".length));

  const allToken = mechanisms.find((m) => /^[+\-~?]?all$/i.test(m));
  let allQualifier: string | null = null;
  const warnings: string[] = [];

  if (spfRecords.length > 1) {
    warnings.push("Multiple v=spf1 records found; RFC 7208 permits only one.");
  }

  if (!allToken) {
    warnings.push("SPF record does not end with an explicit 'all' mechanism.");
  } else if (allToken === "-all") {
    allQualifier = "fail (-all)";
  } else if (allToken === "~all") {
    allQualifier = "softfail (~all)";
  } else if (allToken === "?all") {
    allQualifier = "neutral (?all)";
    warnings.push("Neutral (?all) provides weak spoofing protection.");
  } else if (allToken === "+all" || allToken === "all") {
    allQualifier = "pass (+all)";
    warnings.push("Permissive +all allows any server to send mail.");
  }

  if (includes.length > 10) {
    warnings.push("SPF includes exceed 10 DNS lookup limit risk.");
  }

  return {
    present: true,
    raw,
    mechanisms,
    includes,
    allQualifier,
    warnings,
  };
}

export function parseDmarcRecord(txtRecords: string[]): ParsedDmarc {
  const dmarcRecords = txtRecords.filter((entry) =>
    entry.toLowerCase().startsWith("v=dmarc1"),
  );

  if (dmarcRecords.length === 0) {
    return {
      present: false,
      raw: null,
      policy: null,
      subdomainPolicy: null,
      percentage: null,
      rua: [],
      ruf: [],
      warnings: ["No DMARC (v=DMARC1) record found at _dmarc subdomain."],
    };
  }

  const raw = dmarcRecords[0];
  const tags = new Map<string, string>();
  for (const part of raw.split(";")) {
    const trimmed = part.trim();
    const eqIndex = trimmed.indexOf("=");
    if (eqIndex > 0) {
      tags.set(
        trimmed.slice(0, eqIndex).trim().toLowerCase(),
        trimmed.slice(eqIndex + 1).trim(),
      );
    }
  }

  const policy = tags.get("p") ?? null;
  const subdomainPolicy = tags.get("sp") ?? null;
  const pctRaw = tags.get("pct");
  const percentage =
    pctRaw && /^\d+$/.test(pctRaw) ? Number.parseInt(pctRaw, 10) : null;
  const rua = (tags.get("rua") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const ruf = (tags.get("ruf") ?? "")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);

  const warnings: string[] = [];
  if (policy === "none") {
    warnings.push(
      "DMARC policy is set to 'none' (monitoring only; does not block spoofed mail).",
    );
  }
  if (rua.length === 0) {
    warnings.push("No aggregate reporting URI (rua) configured.");
  }

  return {
    present: true,
    raw,
    policy,
    subdomainPolicy,
    percentage,
    rua,
    ruf,
    warnings,
  };
}

export function refangText(input: string): string {
  return input
    .trim()
    .replace(/^hxxps:\/\//i, "https://")
    .replace(/^hxxp:\/\//i, "http://")
    .replace(/\[\.\]/g, ".")
    .replace(/\(\.\)/g, ".")
    .replace(/\[dot\]/gi, ".")
    .replace(/\[:\]/g, ":")
    .replace(/\[@\]/g, "@")
    .replace(/\[at\]/gi, "@");
}

export function defangText(input: string): string {
  return input
    .trim()
    .replace(/https:\/\//gi, "hxxps://")
    .replace(/http:\/\//gi, "hxxp://")
    .replace(/\./g, "[.]")
    .replace(/@/g, "[@]");
}

export interface ParsedUrlDetails {
  originalInput: string;
  normalizedUrl: string;
  defangedUrl: string;
  protocol: string;
  hostname: string;
  port: string;
  pathname: string;
  hash: string;
  queryParams: Array<{ key: string; value: string }>;
}

export function parseAndDefangUrl(rawInput: string): ParsedUrlDetails {
  const refanged = refangText(rawInput);
  const candidate = /^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(refanged)
    ? refanged
    : `https://${refanged}`;

  const parsed = new URL(candidate);
  const queryParams: Array<{ key: string; value: string }> = [];
  parsed.searchParams.forEach((value, key) => {
    queryParams.push({ key, value });
  });

  return {
    originalInput: rawInput,
    normalizedUrl: parsed.toString(),
    defangedUrl: defangText(parsed.toString()),
    protocol: parsed.protocol.replace(":", ""),
    hostname: parsed.hostname,
    port: parsed.port || (parsed.protocol === "https:" ? "443" : "80"),
    pathname: parsed.pathname,
    hash: parsed.hash,
    queryParams,
  };
}

export interface DetectedTechnology {
  name: string;
  category: string;
  evidence: string;
}

export function detectWebsiteTechnologies(
  html: string,
  headers: Record<string, string> = {},
): DetectedTechnology[] {
  const detected: DetectedTechnology[] = [];
  const add = (name: string, category: string, evidence: string) => {
    if (!detected.some((item) => item.name === name)) {
      detected.push({ name, category, evidence });
    }
  };

  const lowerHtml = html.toLowerCase();
  const normalizedHeaders = Object.fromEntries(
    Object.entries(headers).map(([k, v]) => [k.toLowerCase(), v]),
  );

  // Header fingerprints
  const server = normalizedHeaders.server ?? "";
  const poweredBy = normalizedHeaders["x-powered-by"] ?? "";

  if (
    server.toLowerCase().includes("cloudflare") ||
    normalizedHeaders["cf-ray"]
  ) {
    add("Cloudflare", "CDN / WAF", "CF-Ray or Cloudflare Server header");
  }
  if (server.toLowerCase().includes("nginx")) {
    add("Nginx", "Web Server", `Server: ${server}`);
  }
  if (server.toLowerCase().includes("apache")) {
    add("Apache HTTP Server", "Web Server", `Server: ${server}`);
  }
  if (normalizedHeaders["x-vercel-id"] || server.toLowerCase() === "vercel") {
    add("Vercel", "Hosting / Edge", "X-Vercel-Id or Server header");
  }
  if (
    normalizedHeaders["x-nf-request-id"] ||
    server.toLowerCase() === "netlify"
  ) {
    add("Netlify", "Hosting / Edge", "X-NF-Request-ID or Server header");
  }
  if (normalizedHeaders["x-amz-cf-id"] || normalizedHeaders["x-amz-cf-pop"]) {
    add("Amazon CloudFront", "CDN", "CloudFront response header");
  }
  if (normalizedHeaders["x-served-by"]?.toLowerCase().includes("cache-")) {
    add("Fastly", "CDN", "Fastly X-Served-By header");
  }
  if (poweredBy.toLowerCase().includes("next.js")) {
    add("Next.js", "Framework", `X-Powered-By: ${poweredBy}`);
  }
  if (poweredBy.toLowerCase().includes("express")) {
    add("Express", "Backend Framework", `X-Powered-By: ${poweredBy}`);
  }
  if (poweredBy.toLowerCase().includes("php")) {
    add("PHP", "Runtime", `X-Powered-By: ${poweredBy}`);
  }

  // HTML fingerprints
  const htmlRules: Array<[string, string, RegExp, string]> = [
    [
      "Next.js",
      "Framework",
      /__next|_next\/static|__next_data__/i,
      "Next.js runtime assets",
    ],
    [
      "React",
      "UI Library",
      /data-reactroot|__react|react-dom/i,
      "React DOM markers",
    ],
    [
      "Vue.js",
      "Framework",
      /data-v-[a-f0-9]+|__vue__|vue\.runtime/i,
      "Vue scoped attributes or runtime",
    ],
    ["Nuxt", "Framework", /__nuxt|_nuxt\//i, "Nuxt runtime bundle"],
    [
      "Angular",
      "Framework",
      /ng-version=|app-root/i,
      "Angular ng-version attribute",
    ],
    [
      "SvelteKit",
      "Framework",
      /__sveltekit|_app\/immutable/i,
      "SvelteKit bundle markers",
    ],
    [
      "Astro",
      "Framework",
      /astro-island|generator["']\s+content=["']astro/i,
      "Astro island or generator tag",
    ],
    [
      "WordPress",
      "CMS",
      /wp-content|wp-includes|generator["']\s+content=["']wordpress/i,
      "wp-content / wp-includes",
    ],
    [
      "Shopify",
      "E-Commerce",
      /cdn\.shopify\.com|shopify\.theme/i,
      "Shopify CDN assets",
    ],
    ["Webflow", "CMS", /webflow\.js|data-wf-page/i, "Webflow page attributes"],
    [
      "Drupal",
      "CMS",
      /drupal\.settings|sites\/default\/files/i,
      "Drupal asset paths",
    ],
    [
      "Ghost",
      "CMS",
      /generator["']\s+content=["']ghost/i,
      "Ghost generator meta tag",
    ],
    [
      "Tailwind CSS",
      "CSS Framework",
      /tailwindcss|--tw-ring-color|tw-animate/i,
      "Tailwind utility markers",
    ],
    [
      "Bootstrap",
      "CSS Framework",
      /bootstrap(?:\.min)?\.(?:css|js)/i,
      "Bootstrap stylesheet or script",
    ],
    [
      "jQuery",
      "JavaScript Library",
      /jquery(?:-[0-9.]+)?(?:\.min)?\.js/i,
      "jQuery script reference",
    ],
    [
      "Google Tag Manager",
      "Tag Manager",
      /googletagmanager\.com\/gtm\.js/i,
      "GTM script snippet",
    ],
    [
      "Google Analytics",
      "Analytics",
      /google-analytics\.com|googletagmanager\.com\/gtag/i,
      "GA / gtag script",
    ],
    [
      "Plausible Analytics",
      "Analytics",
      /plausible\.io\/js/i,
      "Plausible script reference",
    ],
    [
      "Cloudflare Turnstile",
      "Security",
      /challenges\.cloudflare\.com\/turnstile/i,
      "Turnstile widget script",
    ],
    [
      "reCAPTCHA",
      "Security",
      /google\.com\/recaptcha|gstatic\.com\/recaptcha/i,
      "reCAPTCHA script",
    ],
    ["Stripe", "Payments", /js\.stripe\.com/i, "Stripe.js script"],
    [
      "Sentry",
      "Monitoring",
      /sentry\.io|browser\.sentry-cdn\.com/i,
      "Sentry SDK reference",
    ],
  ];

  for (const [name, category, regex, evidence] of htmlRules) {
    if (regex.test(lowerHtml)) {
      add(name, category, evidence);
    }
  }

  return detected;
}

export interface ExtractedHtmlMetadata {
  title: string | null;
  description: string | null;
  canonicalUrl: string | null;
  robotsMeta: string | null;
  generator: string | null;
  language: string | null;
  faviconUrl: string | null;
  openGraph: Record<string, string>;
  twitter: Record<string, string>;
  headingsCount: { h1: number; h2: number; h3: number };
  externalLinksCount: number;
  internalLinksCount: number;
}

function decodeBasicEntities(value: string): string {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .trim();
}

function extractTagAttributes(tag: string): Record<string, string> {
  const attrs: Record<string, string> = {};
  const attrRegex = /([a-zA-Z0-9:-]+)\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/g;
  let match: RegExpExecArray | null = attrRegex.exec(tag);
  while (match !== null) {
    const key = match[1].toLowerCase();
    const val = match[2] ?? match[3] ?? match[4] ?? "";
    attrs[key] = decodeBasicEntities(val);
    match = attrRegex.exec(tag);
  }
  return attrs;
}

export function extractHtmlMetadata(
  html: string,
  baseUrl: string,
): ExtractedHtmlMetadata {
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch
    ? decodeBasicEntities(titleMatch[1].replace(/\s+/g, " "))
    : null;

  const htmlTagMatch = html.match(/<html\b([^>]*)>/i);
  const htmlAttrs = htmlTagMatch ? extractTagAttributes(htmlTagMatch[1]) : {};
  const language = htmlAttrs.lang ?? null;

  let description: string | null = null;
  let robotsMeta: string | null = null;
  let generator: string | null = null;
  const openGraph: Record<string, string> = {};
  const twitter: Record<string, string> = {};

  const metaRegex = /<meta\b[^>]*>/gi;
  let metaMatch: RegExpExecArray | null = metaRegex.exec(html);
  while (metaMatch !== null) {
    const attrs = extractTagAttributes(metaMatch[0]);
    const name = (attrs.name ?? "").toLowerCase();
    const property = (attrs.property ?? "").toLowerCase();
    const content = attrs.content ?? "";

    if (name === "description" && content) description = content;
    if (name === "robots" && content) robotsMeta = content;
    if (name === "generator" && content) generator = content;
    if (property.startsWith("og:") && content) {
      openGraph[property] = content;
    }
    if (
      (name.startsWith("twitter:") || property.startsWith("twitter:")) &&
      content
    ) {
      twitter[name || property] = content;
    }
    metaMatch = metaRegex.exec(html);
  }

  let canonicalUrl: string | null = null;
  let faviconUrl: string | null = null;
  const linkRegex = /<link\b[^>]*>/gi;
  let linkMatch: RegExpExecArray | null = linkRegex.exec(html);
  while (linkMatch !== null) {
    const attrs = extractTagAttributes(linkMatch[0]);
    const rel = (attrs.rel ?? "").toLowerCase();
    const href = attrs.href;
    if (rel.split(/\s+/).includes("canonical") && href) {
      try {
        canonicalUrl = new URL(href, baseUrl).toString();
      } catch {
        canonicalUrl = href;
      }
    }
    if (rel.includes("icon") && href && !faviconUrl) {
      try {
        faviconUrl = new URL(href, baseUrl).toString();
      } catch {
        faviconUrl = href;
      }
    }
    linkMatch = linkRegex.exec(html);
  }

  const h1 = (html.match(/<h1\b/gi) ?? []).length;
  const h2 = (html.match(/<h2\b/gi) ?? []).length;
  const h3 = (html.match(/<h3\b/gi) ?? []).length;

  let externalLinksCount = 0;
  let internalLinksCount = 0;
  let baseOrigin = "";
  try {
    baseOrigin = new URL(baseUrl).origin;
  } catch {
    baseOrigin = "";
  }

  const anchorRegex = /<a\b[^>]*href\s*=\s*(?:"([^"]*)"|'([^']*)')/gi;
  let anchorMatch: RegExpExecArray | null = anchorRegex.exec(html);
  while (anchorMatch !== null) {
    const href = anchorMatch[1] ?? anchorMatch[2] ?? "";
    if (
      href &&
      !href.startsWith("#") &&
      !href.startsWith("javascript:") &&
      !href.startsWith("mailto:")
    ) {
      try {
        const resolved = new URL(href, baseUrl);
        if (baseOrigin && resolved.origin === baseOrigin) {
          internalLinksCount++;
        } else {
          externalLinksCount++;
        }
      } catch {
        // Ignore malformed links
      }
    }
    anchorMatch = anchorRegex.exec(html);
  }

  return {
    title,
    description,
    canonicalUrl,
    robotsMeta,
    generator,
    language,
    faviconUrl,
    openGraph,
    twitter,
    headingsCount: { h1, h2, h3 },
    externalLinksCount,
    internalLinksCount,
  };
}

export interface CryptoAddressAnalysis {
  address: string;
  valid: boolean;
  candidates: Array<{
    network: string;
    symbol: string;
    format: string;
    checksumNote: string;
    explorerUrl: string;
  }>;
  disclaimer: string;
}

export function analyzeCryptoAddress(
  rawAddress: string,
): CryptoAddressAnalysis {
  const address = rawAddress.trim();
  const candidates: CryptoAddressAnalysis["candidates"] = [];

  // Bitcoin P2PKH / P2SH / Bech32
  if (/^1[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(address)) {
    candidates.push({
      network: "Bitcoin",
      symbol: "BTC",
      format: "P2PKH Legacy (Base58Check)",
      checksumNote: "Base58 character set and length match Bitcoin P2PKH.",
      explorerUrl: `https://mempool.space/address/${address}`,
    });
  } else if (/^3[1-9A-HJ-NP-Za-km-z]{25,34}$/.test(address)) {
    candidates.push({
      network: "Bitcoin",
      symbol: "BTC",
      format: "P2SH (Base58Check)",
      checksumNote: "Base58 character set and length match Bitcoin P2SH.",
      explorerUrl: `https://mempool.space/address/${address}`,
    });
  } else if (
    /^(bc1)[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38,59}$/i.test(address)
  ) {
    candidates.push({
      network: "Bitcoin",
      symbol: "BTC",
      format: "Bech32 / Taproot SegWit",
      checksumNote: "Bech32 prefix (bc1) and character set valid.",
      explorerUrl: `https://mempool.space/address/${address}`,
    });
  }

  // Ethereum / EVM
  if (/^0x[a-fA-F0-9]{40}$/.test(address)) {
    const hasMixedCase =
      /[a-f]/.test(address.slice(2)) && /[A-F]/.test(address.slice(2));
    candidates.push({
      network: "Ethereum / EVM Compatible (ETH, Arbitrum, Polygon, Base, BSC)",
      symbol: "ETH / EVM",
      format: "Hexadecimal 20-byte address",
      checksumNote: hasMixedCase
        ? "Contains mixed-case EIP-55 style casing."
        : "Lowercase or uppercase hex without mixed-case EIP-55 formatting.",
      explorerUrl: `https://etherscan.io/address/${address}`,
    });
  }

  // Tron
  if (/^T[1-9A-HJ-NP-Za-km-z]{33}$/.test(address)) {
    candidates.push({
      network: "TRON",
      symbol: "TRX",
      format: "Base58Check (T-prefix)",
      checksumNote: "Matches 34-character TRON Base58 format.",
      explorerUrl: `https://tronscan.org/#/address/${address}`,
    });
  }

  // Litecoin
  if (
    /^(L|M)[1-9A-HJ-NP-Za-km-z]{26,33}$/.test(address) ||
    /^ltc1[qpzry9x8gf2tvdw0s3jn54khce6mua7l]{38,59}$/i.test(address)
  ) {
    candidates.push({
      network: "Litecoin",
      symbol: "LTC",
      format: address.toLowerCase().startsWith("ltc1")
        ? "Bech32 SegWit"
        : "Base58Check",
      checksumNote: "Matches Litecoin address prefix and length.",
      explorerUrl: `https://litecoinspace.org/address/${address}`,
    });
  }

  // Dogecoin
  if (/^D[5-9A-HJ-NP-U][1-9A-HJ-NP-Za-km-z]{32}$/.test(address)) {
    candidates.push({
      network: "Dogecoin",
      symbol: "DOGE",
      format: "Base58Check (D-prefix)",
      checksumNote: "Matches 34-character Dogecoin Base58 format.",
      explorerUrl: `https://dogechain.info/address/${address}`,
    });
  }

  // Solana (Base58 32-44 chars, only suggest if not unambiguously prefixed by another standard or as candidate)
  if (
    /^[1-9A-HJ-NP-Za-km-z]{32,44}$/.test(address) &&
    !address.startsWith("0x")
  ) {
    candidates.push({
      network: "Solana",
      symbol: "SOL",
      format: "Ed25519 Base58 Public Key",
      checksumNote:
        "32-44 character Base58 string compatible with Solana public keys.",
      explorerUrl: `https://solscan.io/account/${address}`,
    });
  }

  return {
    address,
    valid: candidates.length > 0,
    candidates,
    disclaimer:
      "Address format validation does not confirm on-chain activity or prove wallet ownership.",
  };
}

const COUNTRY_CALLING_CODES: Array<[string, string, string]> = [
  ["1", "United States / Canada (NANP)", "US / CA"],
  ["7", "Russia / Kazakhstan", "RU / KZ"],
  ["20", "Egypt", "EG"],
  ["27", "South Africa", "ZA"],
  ["30", "Greece", "GR"],
  ["31", "Netherlands", "NL"],
  ["32", "Belgium", "BE"],
  ["33", "France", "FR"],
  ["34", "Spain", "ES"],
  ["36", "Hungary", "HU"],
  ["39", "Italy", "IT"],
  ["40", "Romania", "RO"],
  ["41", "Switzerland", "CH"],
  ["43", "Austria", "AT"],
  ["44", "United Kingdom", "GB"],
  ["45", "Denmark", "DK"],
  ["46", "Sweden", "SE"],
  ["47", "Norway", "NO"],
  ["48", "Poland", "PL"],
  ["49", "Germany", "DE"],
  ["51", "Peru", "PE"],
  ["52", "Mexico", "MX"],
  ["53", "Cuba", "CU"],
  ["54", "Argentina", "AR"],
  ["55", "Brazil", "BR"],
  ["56", "Chile", "CL"],
  ["57", "Colombia", "CO"],
  ["58", "Venezuela", "VE"],
  ["60", "Malaysia", "MY"],
  ["61", "Australia", "AU"],
  ["62", "Indonesia", "ID"],
  ["63", "Philippines", "PH"],
  ["64", "New Zealand", "NZ"],
  ["65", "Singapore", "SG"],
  ["66", "Thailand", "TH"],
  ["81", "Japan", "JP"],
  ["82", "South Korea", "KR"],
  ["84", "Vietnam", "VN"],
  ["86", "China", "CN"],
  ["90", "Turkey", "TR"],
  ["91", "India", "IN"],
  ["92", "Pakistan", "PK"],
  ["93", "Afghanistan", "AF"],
  ["94", "Sri Lanka", "LK"],
  ["95", "Myanmar", "MM"],
  ["98", "Iran", "IR"],
  ["212", "Morocco", "MA"],
  ["213", "Algeria", "DZ"],
  ["216", "Tunisia", "TN"],
  ["234", "Nigeria", "NG"],
  ["254", "Kenya", "KE"],
  ["351", "Portugal", "PT"],
  ["352", "Luxembourg", "LU"],
  ["353", "Ireland", "IE"],
  ["354", "Iceland", "IS"],
  ["358", "Finland", "FI"],
  ["370", "Lithuania", "LT"],
  ["371", "Latvia", "LV"],
  ["372", "Estonia", "EE"],
  ["380", "Ukraine", "UA"],
  ["420", "Czechia", "CZ"],
  ["421", "Slovakia", "SK"],
  ["852", "Hong Kong", "HK"],
  ["853", "Macau", "MO"],
  ["886", "Taiwan", "TW"],
  ["966", "Saudi Arabia", "SA"],
  ["971", "United Arab Emirates", "AE"],
  ["972", "Israel", "IL"],
];

export interface PhoneAnalysisResult {
  originalInput: string;
  e164: string | null;
  countryCode: string | null;
  countryName: string | null;
  isoRegion: string | null;
  nationalDigits: string | null;
  digitCount: number;
  possibleLength: boolean;
  warnings: string[];
  disclaimer: string;
}

export function analyzePhoneNumber(rawInput: string): PhoneAnalysisResult {
  const trimmed = rawInput.trim();
  const normalizedPrefix = trimmed.startsWith("00")
    ? `+${trimmed.slice(2)}`
    : trimmed;

  const hasPlus = normalizedPrefix.startsWith("+");
  const digits = normalizedPrefix.replace(/[^\d]/g, "");
  const warnings: string[] = [];

  if (!hasPlus) {
    warnings.push(
      "Number does not include a '+' international calling code prefix; country identification requires E.164 format.",
    );
  }

  const possibleLength = digits.length >= 7 && digits.length <= 15;
  if (!possibleLength) {
    warnings.push("ITU-T E.164 numbers contain between 7 and 15 digits.");
  }

  let matched: [string, string, string] | null = null;
  if (hasPlus && digits.length >= 7) {
    const sorted = [...COUNTRY_CALLING_CODES].sort(
      (a, b) => b[0].length - a[0].length,
    );
    matched = sorted.find(([code]) => digits.startsWith(code)) ?? null;
    if (!matched) {
      warnings.push(
        "Calling code prefix was not found in the built-in ITU table.",
      );
    }
  }

  return {
    originalInput: rawInput,
    e164: hasPlus && possibleLength ? `+${digits}` : null,
    countryCode: matched ? `+${matched[0]}` : null,
    countryName: matched ? matched[1] : null,
    isoRegion: matched ? matched[2] : null,
    nationalDigits: matched ? digits.slice(matched[0].length) : null,
    digitCount: digits.length,
    possibleLength,
    warnings,
    disclaimer:
      "Numbering-plan analysis only. Does not determine real-time location, carrier porting, or subscriber identity.",
  };
}

export interface SearchDorkQuery {
  category: string;
  label: string;
  query: string;
  googleUrl: string;
  duckDuckGoUrl: string;
  bingUrl: string;
}

export function buildSearchDorks(rawTarget: string): SearchDorkQuery[] {
  const target = rawTarget
    .trim()
    .replace(/^https?:\/\//i, "")
    .split("/")[0];
  const safeQuoted = `"${target}"`;

  const templates: Array<{ category: string; label: string; query: string }> = [
    {
      category: "Domain Research",
      label: "Subdomains & Indexed Pages",
      query: `site:${target} -www.${target}`,
    },
    {
      category: "Public Documents",
      label: "Public PDF & Office Documents",
      query: `site:${target} (filetype:pdf OR filetype:docx OR filetype:xlsx OR filetype:pptx)`,
    },
    {
      category: "Public Documents",
      label: "Presentations & Spreadsheets",
      query: `site:${target} (filetype:csv OR filetype:odt OR filetype:rtf)`,
    },
    {
      category: "Technical Files",
      label: "Publicly Indexed Sitemaps & Config Specs",
      query: `site:${target} (inurl:robots.txt OR inurl:sitemap.xml OR inurl:.well-known)`,
    },
    {
      category: "Public Security Research",
      label: "Security Policy & Bug Bounty Disclosures",
      query: `site:${target} ("security.txt" OR "vulnerability disclosure" OR "bug bounty")`,
    },
    {
      category: "Public Profile Discovery",
      label: "GitHub & Developer Mentions",
      query: `site:github.com ${safeQuoted}`,
    },
    {
      category: "Public Company Information",
      label: "News, Press Releases & Filings",
      query: `${safeQuoted} ("press release" OR "annual report" OR "subsidiary")`,
    },
    {
      category: "Public Profile Discovery",
      label: "LinkedIn & Professional Profiles",
      query: `site:linkedin.com ${safeQuoted}`,
    },
  ];

  return templates.map((item) => ({
    ...item,
    googleUrl: `https://www.google.com/search?q=${encodeURIComponent(item.query)}`,
    duckDuckGoUrl: `https://duckduckgo.com/?q=${encodeURIComponent(item.query)}`,
    bingUrl: `https://www.bing.com/search?q=${encodeURIComponent(item.query)}`,
  }));
}

export interface DecodedJwtResult {
  validStructure: boolean;
  header: Record<string, unknown> | null;
  payload: Record<string, unknown> | null;
  signatureSegment: string;
  issuedAt: string | null;
  expiresAt: string | null;
  isExpired: boolean | null;
  warning: string;
}

function decodeBase64UrlToUtf8(segment: string): string {
  const normalized = segment.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "=",
  );
  if (typeof Buffer !== "undefined") {
    return Buffer.from(padded, "base64").toString("utf8");
  }
  const binary = atob(padded);
  const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
  return new TextDecoder().decode(bytes);
}

export function decodeJwtUnsafe(token: string): DecodedJwtResult {
  const parts = token.trim().split(".");
  if (parts.length !== 3) {
    return {
      validStructure: false,
      header: null,
      payload: null,
      signatureSegment: "",
      issuedAt: null,
      expiresAt: null,
      isExpired: null,
      warning:
        "Invalid JWT structure. Expected 3 dot-separated Base64URL segments.",
    };
  }

  try {
    const header = JSON.parse(decodeBase64UrlToUtf8(parts[0])) as Record<
      string,
      unknown
    >;
    const payload = JSON.parse(decodeBase64UrlToUtf8(parts[1])) as Record<
      string,
      unknown
    >;

    const iat =
      typeof payload.iat === "number"
        ? new Date(payload.iat * 1000).toISOString()
        : null;
    const expDate =
      typeof payload.exp === "number" ? new Date(payload.exp * 1000) : null;

    return {
      validStructure: true,
      header,
      payload,
      signatureSegment: parts[2],
      issuedAt: iat,
      expiresAt: expDate ? expDate.toISOString() : null,
      isExpired: expDate ? expDate.getTime() < Date.now() : null,
      warning:
        "Signature NOT verified. Decoded header and claims must not be treated as authenticated.",
    };
  } catch {
    return {
      validStructure: false,
      header: null,
      payload: null,
      signatureSegment: parts[2] ?? "",
      issuedAt: null,
      expiresAt: null,
      isExpired: null,
      warning: "Failed to Base64URL-decode or parse JWT JSON segments.",
    };
  }
}

export interface Ipv4SubnetInfo {
  cidr: string;
  ip: string;
  prefix: number;
  netmask: string;
  wildcardMask: string;
  networkAddress: string;
  broadcastAddress: string;
  firstUsableHost: string;
  lastUsableHost: string;
  totalAddresses: number;
  usableHosts: number;
  ipClass: string;
}

function uint32ToIpv4(num: number): string {
  return [
    (num >>> 24) & 0xff,
    (num >>> 16) & 0xff,
    (num >>> 8) & 0xff,
    num & 0xff,
  ].join(".");
}

export function calculateIpv4Subnet(rawCidr: string): Ipv4SubnetInfo {
  const trimmed = rawCidr.trim();
  const [ipPart, prefixPart = "24"] = trimmed.split("/");
  const octets = ipPart.split(".");
  if (octets.length !== 4) {
    throw new Error("Invalid IPv4 CIDR format (expected e.g. 192.168.1.0/24).");
  }

  let ipInt = 0;
  for (const octet of octets) {
    if (!/^\d{1,3}$/.test(octet)) {
      throw new Error("Invalid IPv4 octet.");
    }
    const n = Number(octet);
    if (n < 0 || n > 255) {
      throw new Error("IPv4 octet out of range (0-255).");
    }
    ipInt = ((ipInt << 8) | n) >>> 0;
  }

  if (!/^\d{1,2}$/.test(prefixPart)) {
    throw new Error("Invalid CIDR prefix length.");
  }
  const prefix = Number(prefixPart);
  if (prefix < 0 || prefix > 32) {
    throw new Error("CIDR prefix must be between 0 and 32.");
  }

  const mask = prefix === 0 ? 0 : (0xffffffff << (32 - prefix)) >>> 0;
  const wildcard = ~mask >>> 0;
  const network = (ipInt & mask) >>> 0;
  const broadcast = (network | wildcard) >>> 0;
  const totalAddresses = 2 ** (32 - prefix);
  const usableHosts =
    prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
  const firstUsable = prefix >= 31 ? network : (network + 1) >>> 0;
  const lastUsable = prefix >= 31 ? broadcast : (broadcast - 1) >>> 0;

  const firstOctet = (ipInt >>> 24) & 0xff;
  const ipClass =
    firstOctet < 128
      ? "Class A"
      : firstOctet < 192
        ? "Class B"
        : firstOctet < 224
          ? "Class C"
          : firstOctet < 240
            ? "Class D (Multicast)"
            : "Class E (Reserved)";

  return {
    cidr: `${uint32ToIpv4(network)}/${prefix}`,
    ip: ipPart,
    prefix,
    netmask: uint32ToIpv4(mask),
    wildcardMask: uint32ToIpv4(wildcard),
    networkAddress: uint32ToIpv4(network),
    broadcastAddress: uint32ToIpv4(broadcast),
    firstUsableHost: uint32ToIpv4(firstUsable),
    lastUsableHost: uint32ToIpv4(lastUsable),
    totalAddresses,
    usableHosts,
    ipClass,
  };
}

export interface ParsedUserAgent {
  raw: string;
  browser: string;
  os: string;
  deviceType: "Mobile" | "Tablet" | "Bot / Automated" | "Desktop";
}

export function parseUserAgent(rawUa: string): ParsedUserAgent {
  const ua = rawUa.trim();

  let browser = "Unknown";
  if (/Edg\/([\d.]+)/i.test(ua)) browser = `Microsoft Edge ${RegExp.$1}`;
  else if (/OPR\/([\d.]+)/i.test(ua)) browser = `Opera ${RegExp.$1}`;
  else if (/Chrome\/([\d.]+)/i.test(ua) && !/Chromium/i.test(ua))
    browser = `Google Chrome ${RegExp.$1}`;
  else if (/Firefox\/([\d.]+)/i.test(ua))
    browser = `Mozilla Firefox ${RegExp.$1}`;
  else if (/Version\/([\d.]+).*Safari/i.test(ua))
    browser = `Safari ${RegExp.$1}`;
  else if (/curl\/([\d.]+)/i.test(ua)) browser = `curl ${RegExp.$1}`;
  else if (/python-requests\/([\d.]+)/i.test(ua))
    browser = `python-requests ${RegExp.$1}`;

  let os = "Unknown";
  if (/Windows NT 10\.0/i.test(ua)) os = "Windows 10/11";
  else if (/Windows NT/i.test(ua)) os = "Windows";
  else if (/Mac OS X ([\d_]+)/i.test(ua))
    os = `macOS ${RegExp.$1.replace(/_/g, ".")}`;
  else if (/Android ([\d.]+)/i.test(ua)) os = `Android ${RegExp.$1}`;
  else if (/iPhone OS ([\d_]+)/i.test(ua))
    os = `iOS ${RegExp.$1.replace(/_/g, ".")}`;
  else if (/Linux/i.test(ua)) os = "Linux";

  let deviceType: ParsedUserAgent["deviceType"] = "Desktop";
  if (/bot|crawler|spider|curl|wget|python-requests/i.test(ua)) {
    deviceType = "Bot / Automated";
  } else if (/iPad|Tablet/i.test(ua)) {
    deviceType = "Tablet";
  } else if (/Mobile|iPhone|Android/i.test(ua)) {
    deviceType = "Mobile";
  }

  return { raw: ua, browser, os, deviceType };
}

export function identifyFileSignature(bytes: Uint8Array): string {
  if (bytes.length === 0) return "Empty (0 bytes)";
  const hex = (len: number) =>
    Array.from(bytes.subarray(0, len))
      .map((b) => b.toString(16).padStart(2, "0"))
      .join("");

  const h8 = hex(8);
  if (h8 === "89504e470d0a1a0a") return "PNG Image (image/png)";
  if (h8.startsWith("ffd8ff")) return "JPEG Image (image/jpeg)";
  if (h8.startsWith("47494638")) return "GIF Image (image/gif)";
  if (h8.startsWith("25504446")) return "PDF Document (application/pdf)";
  if (h8.startsWith("504b0304"))
    return "ZIP Archive / Office Open XML (application/zip)";
  if (h8.startsWith("1f8b08"))
    return "GZIP Compressed Archive (application/gzip)";
  if (h8.startsWith("7f454c46")) return "ELF Executable / Object";
  if (h8.startsWith("4d5a")) return "Windows PE / MZ Executable";
  if (h8.startsWith("52494646")) return "RIFF Container (WebP / WAV / AVI)";
  if (h8.startsWith("494433") || h8.startsWith("fffb")) return "MP3 Audio";
  if (h8.startsWith("3c3f786d6c") || h8.startsWith("3c21444f43"))
    return "XML / HTML Text Document";

  return "Unknown / Plain Text or Binary";
}

// Pure-TypeScript RFC 1321 MD5 implementation for legacy IOC hash identification
export function computeMd5(input: Uint8Array): string {
  const s = [
    7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 7, 12, 17, 22, 5, 9, 14, 20, 5,
    9, 14, 20, 5, 9, 14, 20, 5, 9, 14, 20, 4, 11, 16, 23, 4, 11, 16, 23, 4, 11,
    16, 23, 4, 11, 16, 23, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10, 15, 21, 6, 10,
    15, 21,
  ];
  const K = new Uint32Array(64);
  for (let i = 0; i < 64; i++) {
    K[i] = Math.floor(Math.abs(Math.sin(i + 1)) * 0x100000000) >>> 0;
  }

  const origLenBits = input.length * 8;
  const withOne = input.length + 1;
  const padLen = (56 - (withOne % 64) + 64) % 64;
  const padded = new Uint8Array(withOne + padLen + 8);
  padded.set(input);
  padded[input.length] = 0x80;

  const view = new DataView(padded.buffer);
  view.setUint32(padded.length - 8, origLenBits >>> 0, true);
  view.setUint32(
    padded.length - 4,
    Math.floor(origLenBits / 0x100000000) >>> 0,
    true,
  );

  let a0 = 0x67452301;
  let b0 = 0xefcdab89;
  let c0 = 0x98badcfe;
  let d0 = 0x10325476;

  for (let offset = 0; offset < padded.length; offset += 64) {
    const M = new Uint32Array(16);
    for (let j = 0; j < 16; j++) {
      M[j] = view.getUint32(offset + j * 4, true);
    }

    let A = a0;
    let B = b0;
    let C = c0;
    let D = d0;

    for (let i = 0; i < 64; i++) {
      let F = 0;
      let g = 0;
      if (i < 16) {
        F = (B & C) | (~B & D);
        g = i;
      } else if (i < 32) {
        F = (D & B) | (~D & C);
        g = (5 * i + 1) % 16;
      } else if (i < 48) {
        F = B ^ C ^ D;
        g = (3 * i + 5) % 16;
      } else {
        F = C ^ (B | ~D);
        g = (7 * i) % 16;
      }

      F = (F + A + K[i] + M[g]) >>> 0;
      A = D;
      D = C;
      C = B;
      const shift = s[i];
      B = (B + ((F << shift) | (F >>> (32 - shift)))) >>> 0;
    }

    a0 = (a0 + A) >>> 0;
    b0 = (b0 + B) >>> 0;
    c0 = (c0 + C) >>> 0;
    d0 = (d0 + D) >>> 0;
  }

  const out = new Uint8Array(16);
  const outView = new DataView(out.buffer);
  outView.setUint32(0, a0, true);
  outView.setUint32(4, b0, true);
  outView.setUint32(8, c0, true);
  outView.setUint32(12, d0, true);

  return Array.from(out)
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}
