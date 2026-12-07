import { describe, expect, it } from "vitest";
import {
  analyzeCryptoAddress,
  analyzePhoneNumber,
  calculateIpv4Subnet,
  computeMd5,
  decodeJwtUnsafe,
  defangText,
  detectWebsiteTechnologies,
  identifyFileSignature,
  parseAndDefangUrl,
  parseDmarcRecord,
  parseSpfRecord,
  refangText,
} from "@/lib/osint/client-tools";
import { OSINT_TOOLS } from "@/lib/osint/registry";

describe("OSINT Client Parsers & Tool Registry", () => {
  it("parses SPF and DMARC records accurately", () => {
    const spf = parseSpfRecord(["v=spf1 include:_spf.google.com -all"]);
    expect(spf.present).toBe(true);
    expect(spf.includes).toEqual(["_spf.google.com"]);
    expect(spf.allQualifier).toBe("fail (-all)");

    const dmarc = parseDmarcRecord([
      "v=DMARC1; p=reject; sp=quarantine; pct=100; rua=mailto:dmarc@example.com",
    ]);
    expect(dmarc.present).toBe(true);
    expect(dmarc.policy).toBe("reject");
    expect(dmarc.subdomainPolicy).toBe("quarantine");
    expect(dmarc.percentage).toBe(100);
    expect(dmarc.rua).toEqual(["mailto:dmarc@example.com"]);
  });

  it("defangs and refangs URLs and IOCs", () => {
    expect(defangText("https://phish.example.com/login")).toBe(
      "hxxps://phish[.]example[.]com/login",
    );
    expect(refangText("hxxps://phish[.]example[.]com/login")).toBe(
      "https://phish.example.com/login",
    );

    const parsed = parseAndDefangUrl(
      "hxxps://example[.]com/search?q=osint&tag=dns",
    );
    expect(parsed.normalizedUrl).toBe(
      "https://example.com/search?q=osint&tag=dns",
    );
    expect(parsed.hostname).toBe("example.com");
    expect(parsed.queryParams).toHaveLength(2);
  });

  it("detects website technologies from HTML and headers", () => {
    const techs = detectWebsiteTechnologies(
      '<html><head></head><body><div id="__next"></div><script src="/_next/static/chunk.js"></script></body></html>',
      { server: "cloudflare", "cf-ray": "12345" },
    );
    const names = techs.map((t) => t.name);
    expect(names).toContain("Next.js");
    expect(names).toContain("Cloudflare");
  });

  it("validates cryptocurrency addresses across networks", () => {
    const btc = analyzeCryptoAddress(
      "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    );
    expect(btc.valid).toBe(true);
    expect(btc.candidates.some((c) => c.symbol === "BTC")).toBe(true);

    const eth = analyzeCryptoAddress(
      "0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe",
    );
    expect(eth.valid).toBe(true);
    expect(eth.candidates[0]?.symbol).toBe("ETH / EVM");

    const invalid = analyzeCryptoAddress("not-a-wallet");
    expect(invalid.valid).toBe(false);
  });

  it("analyzes international phone numbers lawfully", () => {
    const uk = analyzePhoneNumber("+44 20 7946 0958");
    expect(uk.e164).toBe("+442079460958");
    expect(uk.countryCode).toBe("+44");
    expect(uk.countryName).toBe("United Kingdom");
    expect(uk.possibleLength).toBe(true);
  });

  it("calculates IPv4 CIDR subnets accurately", () => {
    const subnet = calculateIpv4Subnet("192.168.10.42/24");
    expect(subnet.networkAddress).toBe("192.168.10.0");
    expect(subnet.broadcastAddress).toBe("192.168.10.255");
    expect(subnet.firstUsableHost).toBe("192.168.10.1");
    expect(subnet.lastUsableHost).toBe("192.168.10.254");
    expect(subnet.usableHosts).toBe(254);
  });

  it("decodes JWT claims without claiming signature verification", () => {
    const header = Buffer.from(
      JSON.stringify({ alg: "HS256", typ: "JWT" }),
    ).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({ sub: "user-1", role: "analyst" }),
    ).toString("base64url");
    const decoded = decodeJwtUnsafe(`${header}.${payload}.sig`);
    expect(decoded.validStructure).toBe(true);
    expect(decoded.payload?.sub).toBe("user-1");
    expect(decoded.warning).toContain("NOT verified");
  });

  it("computes RFC 1321 MD5 digests and magic-byte signatures", () => {
    const md5 = computeMd5(new TextEncoder().encode("abc"));
    expect(md5).toBe("900150983cd24fb0d6963f7d28e17f72");

    const pngSig = identifyFileSignature(
      new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    );
    expect(pngSig).toContain("PNG");
  });

  it("maintains unique slugs and SEO metadata across all registered tools", () => {
    const slugs = new Set(OSINT_TOOLS.map((t) => t.slug));
    const titles = new Set(OSINT_TOOLS.map((t) => t.seoTitle));
    const descriptions = new Set(OSINT_TOOLS.map((t) => t.seoDescription));

    expect(slugs.size).toBe(OSINT_TOOLS.length);
    expect(titles.size).toBe(OSINT_TOOLS.length);
    expect(descriptions.size).toBe(OSINT_TOOLS.length);
    expect(OSINT_TOOLS.length).toBeGreaterThanOrEqual(15);
  });
});
