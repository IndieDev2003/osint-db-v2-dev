import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
import { AppError } from "@/lib/errors";

const BLOCKED_EXACT_HOSTNAMES = new Set([
  "localhost",
  "localhost.localdomain",
  "ip6-localhost",
  "ip6-loopback",
  "metadata.google.internal",
  "metadata",
  "169.254.169.254",
]);

const BLOCKED_HOSTNAME_SUFFIXES = [
  ".localhost",
  ".local",
  ".internal",
  ".localdomain",
  ".home.arpa",
];

const ALLOWED_PORTS = new Set(["", "80", "443"]);

function parseIpv4ToUint32(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;

  let result = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const num = Number(part);
    if (num < 0 || num > 255) return null;
    result = ((result << 8) | num) >>> 0;
  }
  return result;
}

function isPrivateOrReservedIpv4(ip: string): boolean {
  const num = parseIpv4ToUint32(ip);
  if (num === null) return true;

  const ranges: Array<[number, number]> = [
    [0x00000000, 0x00ffffff], // 0.0.0.0/8 (this network)
    [0x0a000000, 0x0affffff], // 10.0.0.0/8 (RFC1918)
    [0x64400000, 0x647fffff], // 100.64.0.0/10 (CGNAT)
    [0x7f000000, 0x7fffffff], // 127.0.0.0/8 (loopback)
    [0xa9fe0000, 0xa9feffff], // 169.254.0.0/16 (link-local / cloud metadata)
    [0xac100000, 0xac1fffff], // 172.16.0.0/12 (RFC1918)
    [0xc0000000, 0xc00000ff], // 192.0.0.0/24 (IETF protocol assignments)
    [0xc0000200, 0xc00002ff], // 192.0.2.0/24 (TEST-NET-1)
    [0xc0a80000, 0xc0a8ffff], // 192.168.0.0/16 (RFC1918)
    [0xc6120000, 0xc613ffff], // 198.18.0.0/15 (benchmarking)
    [0xc6336400, 0xc63364ff], // 198.51.100.0/24 (TEST-NET-2)
    [0xcb007100, 0xcb0071ff], // 203.0.113.0/24 (TEST-NET-3)
    [0xe0000000, 0xffffffff], // 224.0.0.0/4 multicast + 240.0.0.0/4 reserved/broadcast
  ];

  return ranges.some(([start, end]) => num >= start && num <= end);
}

function expandIpv6Hextets(raw: string): number[] | null {
  const withoutZone = raw.split("%")[0].toLowerCase();

  // Check for IPv4-embedded tail (e.g. ::ffff:127.0.0.1)
  const lastColon = withoutZone.lastIndexOf(":");
  let working = withoutZone;
  let embeddedIpv4Hextets: number[] | null = null;

  if (lastColon !== -1 && withoutZone.slice(lastColon + 1).includes(".")) {
    const ipv4Part = withoutZone.slice(lastColon + 1);
    const v4Num = parseIpv4ToUint32(ipv4Part);
    if (v4Num === null) return null;
    embeddedIpv4Hextets = [(v4Num >>> 16) & 0xffff, v4Num & 0xffff];
    working = withoutZone.slice(0, lastColon + 1);
    if (working.endsWith("::") === false && working.endsWith(":")) {
      working = working.slice(0, -1);
    }
  }

  const doubleColonParts = working.split("::");
  if (doubleColonParts.length > 2) return null;

  const parseSegment = (segment: string): number[] | null => {
    if (!segment) return [];
    const parts = segment.split(":");
    const out: number[] = [];
    for (const part of parts) {
      if (!/^[0-9a-f]{1,4}$/.test(part)) return null;
      out.push(Number.parseInt(part, 16));
    }
    return out;
  };

  const head = parseSegment(doubleColonParts[0] ?? "");
  if (!head) return null;

  const targetTotal = embeddedIpv4Hextets ? 6 : 8;

  if (doubleColonParts.length === 1) {
    if (head.length !== targetTotal) return null;
    return embeddedIpv4Hextets ? [...head, ...embeddedIpv4Hextets] : head;
  }

  const tail = parseSegment(doubleColonParts[1] ?? "");
  if (!tail) return null;

  const zeroCount = targetTotal - (head.length + tail.length);
  if (zeroCount < 0) return null;

  const zeros = Array<number>(zeroCount).fill(0);
  return embeddedIpv4Hextets
    ? [...head, ...zeros, ...tail, ...embeddedIpv4Hextets]
    : [...head, ...zeros, ...tail];
}

function isPrivateOrReservedIpv6(ip: string): boolean {
  const hextets = expandIpv6Hextets(ip);
  if (!hextets || hextets.length !== 8) return true;

  const isAllZeroPrefix =
    hextets[0] === 0 &&
    hextets[1] === 0 &&
    hextets[2] === 0 &&
    hextets[3] === 0 &&
    hextets[4] === 0;

  // :: (unspecified) and ::1 (loopback)
  if (
    isAllZeroPrefix &&
    hextets[5] === 0 &&
    hextets[6] === 0 &&
    (hextets[7] === 0 || hextets[7] === 1)
  ) {
    return true;
  }

  // IPv4-mapped ::ffff:0:0/96
  if (isAllZeroPrefix && hextets[5] === 0xffff) {
    const v4 = `${(hextets[6] >>> 8) & 0xff}.${hextets[6] & 0xff}.${(hextets[7] >>> 8) & 0xff}.${hextets[7] & 0xff}`;
    return isPrivateOrReservedIpv4(v4);
  }

  // IPv4-compatible ::/96
  if (isAllZeroPrefix && hextets[5] === 0) {
    const v4 = `${(hextets[6] >>> 8) & 0xff}.${hextets[6] & 0xff}.${(hextets[7] >>> 8) & 0xff}.${hextets[7] & 0xff}`;
    return isPrivateOrReservedIpv4(v4);
  }

  // 64:ff9b::/96 NAT64 well-known prefix
  if (
    hextets[0] === 0x0064 &&
    hextets[1] === 0xff9b &&
    hextets[2] === 0 &&
    hextets[3] === 0 &&
    hextets[4] === 0 &&
    hextets[5] === 0
  ) {
    const v4 = `${(hextets[6] >>> 8) & 0xff}.${hextets[6] & 0xff}.${(hextets[7] >>> 8) & 0xff}.${hextets[7] & 0xff}`;
    return isPrivateOrReservedIpv4(v4);
  }

  // fc00::/7 Unique Local Addresses (ULA)
  if ((hextets[0] & 0xfe00) === 0xfc00) {
    return true;
  }

  // fe80::/10 Link-local
  if ((hextets[0] & 0xffc0) === 0xfe80) {
    return true;
  }

  // ff00::/8 Multicast
  if ((hextets[0] & 0xff00) === 0xff00) {
    return true;
  }

  // 2001:db8::/32 Documentation
  if (hextets[0] === 0x2001 && hextets[1] === 0x0db8) {
    return true;
  }

  return false;
}

export function isPrivateOrReservedIp(ip: string): boolean {
  const cleaned = ip.trim().replace(/^\[|\]$/g, "");
  const version = isIP(cleaned);

  if (version === 4) {
    return isPrivateOrReservedIpv4(cleaned);
  }

  if (version === 6) {
    return isPrivateOrReservedIpv6(cleaned);
  }

  return true;
}

export function isBlockedHostname(hostname: string): boolean {
  const normalized = hostname
    .trim()
    .toLowerCase()
    .replace(/^\[|\]$/g, "")
    .replace(/\.$/, "");

  if (!normalized) return true;
  if (BLOCKED_EXACT_HOSTNAMES.has(normalized)) return true;

  if (BLOCKED_HOSTNAME_SUFFIXES.some((suffix) => normalized.endsWith(suffix))) {
    return true;
  }

  if (isIP(normalized) !== 0 && isPrivateOrReservedIp(normalized)) {
    return true;
  }

  return false;
}

export function validatePublicUrl(rawUrl: string): URL {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl.trim());
  } catch {
    throw new AppError("VALIDATION_ERROR", "Invalid URL format.");
  }

  if (!["http:", "https:"].includes(parsed.protocol)) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Only HTTP and HTTPS protocols are permitted.",
    );
  }

  if (parsed.username || parsed.password) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Embedded credentials in URLs are not permitted.",
    );
  }

  if (!ALLOWED_PORTS.has(parsed.port)) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Only standard web ports (80 and 443) are permitted.",
    );
  }

  const host = parsed.hostname.replace(/^\[|\]$/g, "");
  if (!host || isBlockedHostname(host)) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Target host is private, internal, or restricted.",
    );
  }

  if (isIP(host) === 0 && !host.includes(".")) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Target hostname must be a public domain name.",
    );
  }

  return parsed;
}

export async function resolveAndValidateHost(
  hostname: string,
): Promise<string[]> {
  const cleaned = hostname.trim().replace(/^\[|\]$/g, "");

  if (isBlockedHostname(cleaned)) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Target host is private, internal, or restricted.",
    );
  }

  if (isIP(cleaned) !== 0) {
    if (isPrivateOrReservedIp(cleaned)) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Private or reserved IP addresses are blocked.",
      );
    }
    return [cleaned];
  }

  let records: Array<{ address: string; family: number }>;
  try {
    records = await lookup(cleaned, { all: true, verbatim: true });
  } catch {
    throw new AppError(
      "PROVIDER_ERROR",
      `Could not resolve DNS records for ${cleaned}.`,
    );
  }

  if (!records.length) {
    throw new AppError(
      "PROVIDER_ERROR",
      `No DNS address records found for ${cleaned}.`,
    );
  }

  const ips = [...new Set(records.map((r) => r.address))];
  for (const ip of ips) {
    if (isPrivateOrReservedIp(ip)) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Target hostname resolved to a private or reserved IP address.",
      );
    }
  }

  return ips;
}

export interface SafeFetchOptions {
  timeoutMs?: number;
  maxBytes?: number;
  maxRedirects?: number;
  method?: "GET" | "HEAD";
  headers?: Record<string, string>;
}

export interface SafeFetchRedirectHop {
  url: string;
  status: number;
  location: string;
}

export interface SafeFetchResult {
  finalUrl: string;
  status: number;
  statusText: string;
  headers: Record<string, string>;
  setCookies: string[];
  bodyText: string;
  truncated: boolean;
  redirectChain: SafeFetchRedirectHop[];
  resolvedIps: string[];
  durationMs: number;
}

export async function safeFetch(
  rawUrl: string,
  options: SafeFetchOptions = {},
): Promise<SafeFetchResult> {
  const timeoutMs = options.timeoutMs ?? 8000;
  const maxBytes = options.maxBytes ?? 2 * 1024 * 1024;
  const maxRedirects = options.maxRedirects ?? 5;
  const method = options.method ?? "GET";

  const startedAt = Date.now();
  let currentUrl = validatePublicUrl(rawUrl).toString();
  const redirectChain: SafeFetchRedirectHop[] = [];
  let resolvedIps: string[] = [];

  for (let hop = 0; hop <= maxRedirects; hop++) {
    const parsed = validatePublicUrl(currentUrl);
    resolvedIps = await resolveAndValidateHost(parsed.hostname);

    let response: Response;
    try {
      response = await fetch(parsed.toString(), {
        method,
        redirect: "manual",
        signal: AbortSignal.timeout(timeoutMs),
        headers: {
          "User-Agent": "OSINTEngine-Recon/1.0 (+https://osintengine.space)",
          Accept:
            "text/html,application/xhtml+xml,application/xml;q=0.9,application/json;q=0.8,*/*;q=0.5",
          ...options.headers,
        },
      });
    } catch (error) {
      if (error instanceof AppError) throw error;
      throw new AppError(
        "PROVIDER_ERROR",
        error instanceof Error && error.name === "TimeoutError"
          ? "Target request timed out."
          : "Failed to connect to target URL.",
      );
    }

    if (response.status >= 300 && response.status < 400) {
      const location = response.headers.get("location");
      if (!location) {
        return {
          finalUrl: parsed.toString(),
          status: response.status,
          statusText: response.statusText,
          headers: Object.fromEntries(response.headers.entries()),
          setCookies: response.headers.getSetCookie?.() ?? [],
          bodyText: "",
          truncated: false,
          redirectChain,
          resolvedIps,
          durationMs: Date.now() - startedAt,
        };
      }

      if (hop === maxRedirects) {
        throw new AppError(
          "VALIDATION_ERROR",
          `Maximum redirect limit (${maxRedirects}) exceeded.`,
        );
      }

      const nextUrl = new URL(location, parsed).toString();
      redirectChain.push({
        url: parsed.toString(),
        status: response.status,
        location: nextUrl,
      });
      currentUrl = nextUrl;
      continue;
    }

    // Read body safely with byte limit
    let bodyText = "";
    let truncated = false;

    if (method !== "HEAD" && response.body) {
      const reader = response.body.getReader();
      const chunks: Uint8Array[] = [];
      let totalBytes = 0;

      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!value) continue;

          if (totalBytes + value.byteLength > maxBytes) {
            const remaining = maxBytes - totalBytes;
            if (remaining > 0) {
              chunks.push(value.subarray(0, remaining));
              totalBytes += remaining;
            }
            truncated = true;
            await reader.cancel();
            break;
          }

          chunks.push(value);
          totalBytes += value.byteLength;
        }
      } catch {
        // Ignore stream cancel errors after truncation
      }

      const merged = new Uint8Array(totalBytes);
      let offset = 0;
      for (const chunk of chunks) {
        merged.set(chunk, offset);
        offset += chunk.byteLength;
      }
      bodyText = new TextDecoder("utf-8", { fatal: false }).decode(merged);
    }

    const headersRecord: Record<string, string> = {};
    response.headers.forEach((val, key) => {
      headersRecord[key.toLowerCase()] = val;
    });

    return {
      finalUrl: parsed.toString(),
      status: response.status,
      statusText: response.statusText,
      headers: headersRecord,
      setCookies: response.headers.getSetCookie?.() ?? [],
      bodyText,
      truncated,
      redirectChain,
      resolvedIps,
      durationMs: Date.now() - startedAt,
    };
  }

  throw new AppError("PROVIDER_ERROR", "Unexpected redirect termination.");
}
