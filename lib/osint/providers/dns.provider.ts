import {
  resolve4,
  resolve6,
  resolveCaa,
  resolveCname,
  resolveMx,
  resolveNs,
  resolveSoa,
  resolveTxt,
  reverse,
} from "node:dns/promises";
import { parseDmarcRecord, parseSpfRecord } from "@/lib/osint/client-tools";

async function safeResolve<T>(promise: Promise<T>, fallback: T): Promise<T> {
  try {
    return await Promise.race([
      promise,
      new Promise<T>((_, reject) =>
        setTimeout(() => reject(new Error("DNS timeout")), 4500),
      ),
    ]);
  } catch {
    return fallback;
  }
}

export interface DnsLookupData {
  hostname: string;
  records: {
    A: string[];
    AAAA: string[];
    MX: Array<{ exchange: string; priority: number }>;
    TXT: string[];
    NS: string[];
    CNAME: string[];
    SOA: Record<string, unknown> | null;
    CAA: Array<Record<string, unknown>>;
  };
  spf: ReturnType<typeof parseSpfRecord>;
  dmarc: ReturnType<typeof parseDmarcRecord>;
  reverseDns: Array<{ ip: string; hostnames: string[] }>;
}

export async function runDnsProvider(hostname: string): Promise<DnsLookupData> {
  const cleanHost = hostname.trim().toLowerCase().replace(/\.$/, "");

  const [a, aaaa, mx, txtChunks, ns, cname, soa, caa, dmarcTxtChunks] =
    await Promise.all([
      safeResolve(resolve4(cleanHost), []),
      safeResolve(resolve6(cleanHost), []),
      safeResolve(resolveMx(cleanHost), []),
      safeResolve(resolveTxt(cleanHost), []),
      safeResolve(resolveNs(cleanHost), []),
      safeResolve(resolveCname(cleanHost), []),
      safeResolve(resolveSoa(cleanHost), null),
      safeResolve(resolveCaa(cleanHost), []),
      safeResolve(resolveTxt(`_dmarc.${cleanHost}`), []),
    ]);

  const txt = txtChunks.map((chunks) => chunks.join(""));
  const dmarcTxt = dmarcTxtChunks.map((chunks) => chunks.join(""));

  const reverseTargets = [...a.slice(0, 3), ...aaaa.slice(0, 2)];
  const reverseDns = await Promise.all(
    reverseTargets.map(async (ip) => ({
      ip,
      hostnames: await safeResolve(reverse(ip), []),
    })),
  );

  return {
    hostname: cleanHost,
    records: {
      A: a,
      AAAA: aaaa,
      MX: [...mx].sort((x, y) => x.priority - y.priority),
      TXT: txt,
      NS: ns,
      CNAME: cname,
      SOA: soa ? { ...soa } : null,
      CAA: caa.map((entry) => ({ ...entry })),
    },
    spf: parseSpfRecord(txt),
    dmarc: parseDmarcRecord(dmarcTxt),
    reverseDns,
  };
}

export async function runReverseDnsProvider(ip: string): Promise<string[]> {
  return safeResolve(reverse(ip.trim()), []);
}
