export interface CtSubdomainResult {
  domain: string;
  available: boolean;
  subdomains: string[];
  totalCertificatesSeen: number;
  note?: string;
}

export async function runCtProvider(
  domain: string,
): Promise<CtSubdomainResult> {
  const cleanDomain = domain.trim().toLowerCase().replace(/\.$/, "");
  const url = `https://crt.sh/?q=${encodeURIComponent(`%.${cleanDomain}`)}&output=json`;

  try {
    const res = await fetch(url, {
      headers: { Accept: "application/json" },
      signal: AbortSignal.timeout(6500),
    });

    if (!res.ok) {
      return {
        domain: cleanDomain,
        available: false,
        subdomains: [],
        totalCertificatesSeen: 0,
        note: `Certificate Transparency endpoint returned HTTP ${res.status}.`,
      };
    }

    const entries = (await res.json()) as Array<{ name_value?: string }>;
    if (!Array.isArray(entries)) {
      return {
        domain: cleanDomain,
        available: false,
        subdomains: [],
        totalCertificatesSeen: 0,
        note: "Unexpected Certificate Transparency response.",
      };
    }

    const found = new Set<string>();
    for (const entry of entries) {
      if (typeof entry.name_value !== "string") continue;
      for (const line of entry.name_value.split("\n")) {
        const cleaned = line.trim().toLowerCase().replace(/^\*\./, "");
        if (
          cleaned &&
          (cleaned === cleanDomain || cleaned.endsWith(`.${cleanDomain}`)) &&
          /^[a-z0-9.-]+$/.test(cleaned)
        ) {
          found.add(cleaned);
        }
      }
      if (found.size >= 100) break;
    }

    return {
      domain: cleanDomain,
      available: true,
      subdomains: [...found].sort(),
      totalCertificatesSeen: entries.length,
    };
  } catch {
    return {
      domain: cleanDomain,
      available: false,
      subdomains: [],
      totalCertificatesSeen: 0,
      note: "Certificate Transparency (crt.sh) timed out or rate-limited this query.",
    };
  }
}
