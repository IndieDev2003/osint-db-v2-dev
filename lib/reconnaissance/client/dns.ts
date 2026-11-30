const RECORD_TYPES = ["A", "AAAA", "MX", "NS", "TXT", "CNAME", "CAA"] as const;

type DNSAnswer = {
  name: string;
  type: number;
  TTL: number;
  data: string;
};

export async function lookupDNS(domain: string) {
  const results = await Promise.all(
    RECORD_TYPES.map(async (type) => {
      const url = new URL("https://dns.google/resolve");

      url.searchParams.set("name", domain);
      url.searchParams.set("type", type);

      const response = await fetch(url, {
        signal: AbortSignal.timeout(10000),
      });

      if (!response.ok) {
        throw new Error(`DNS lookup failed: ${type}`);
      }

      const data = await response.json();

      return {
        type,
        status: data.Status,
        answers: (data.Answer ?? []) as DNSAnswer[],
      };
    }),
  );

  return results;
}
