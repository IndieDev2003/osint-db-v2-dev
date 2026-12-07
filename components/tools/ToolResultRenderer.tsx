"use client";

import { ExternalLink } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { ToolExecutionResult } from "@/lib/osint/types";

function KeyValueGrid({
  entries,
}: {
  entries: Array<{
    label: string;
    value: string | number | boolean | null | undefined;
  }>;
}) {
  return (
    <div className="grid gap-3 rounded-lg border bg-muted/30 p-4 sm:grid-cols-2 lg:grid-cols-3">
      {entries.map((entry) => (
        <div key={entry.label} className="space-y-0.5">
          <p className="text-xs text-muted-foreground">{entry.label}</p>
          <p className="break-all font-mono text-xs font-medium">
            {entry.value === null ||
            entry.value === undefined ||
            entry.value === ""
              ? "—"
              : String(entry.value)}
          </p>
        </div>
      ))}
    </div>
  );
}

export default function ToolResultRenderer({
  result,
  slug,
}: {
  result: ToolExecutionResult;
  slug: string;
}) {
  const data = result.data as Record<string, any>;

  if (slug === "search-query-builder" && Array.isArray(data.queries)) {
    return (
      <div className="space-y-3">
        {data.queries.map((q: any) => (
          <div
            key={q.label}
            className="flex flex-col justify-between gap-3 rounded-lg border p-3 sm:flex-row sm:items-center"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Badge variant="outline">{q.category}</Badge>
                <span className="text-sm font-medium">{q.label}</span>
              </div>
              <p className="font-mono text-xs text-muted-foreground">
                {q.query}
              </p>
            </div>
            <div className="flex shrink-0 flex-wrap gap-2">
              <a
                href={q.googleUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                Google <ExternalLink className="size-3" />
              </a>
              <a
                href={q.duckDuckGoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-md border px-2.5 py-1 text-xs font-medium hover:bg-muted"
              >
                DuckDuckGo <ExternalLink className="size-3" />
              </a>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (slug === "crypto-wallet-checker" && Array.isArray(data.candidates)) {
    return (
      <div className="space-y-3">
        {data.candidates.length === 0 ? (
          <p className="text-sm text-destructive">
            Address does not match supported Bitcoin, EVM, Solana, TRON,
            Litecoin, or Dogecoin formats.
          </p>
        ) : (
          data.candidates.map((c: any) => (
            <div
              key={`${c.network}-${c.format}`}
              className="flex flex-col justify-between gap-2 rounded-lg border p-4 sm:flex-row sm:items-center"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Badge>{c.symbol}</Badge>
                  <span className="text-sm font-semibold">{c.network}</span>
                </div>
                <p className="text-xs text-muted-foreground">
                  {c.format} — {c.checksumNote}
                </p>
              </div>
              <a
                href={c.explorerUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium hover:bg-muted"
              >
                Open Public Explorer <ExternalLink className="size-3.5" />
              </a>
            </div>
          ))
        )}
      </div>
    );
  }

  if (slug === "phone-analyzer") {
    return (
      <KeyValueGrid
        entries={[
          { label: "E.164 Normalized", value: data.e164 },
          { label: "Country Calling Code", value: data.countryCode },
          { label: "Country / Region", value: data.countryName },
          { label: "ISO Region", value: data.isoRegion },
          { label: "National Digits", value: data.nationalDigits },
          { label: "Digit Count", value: data.digitCount },
        ]}
      />
    );
  }

  if (slug === "hash-generator") {
    return (
      <KeyValueGrid
        entries={[
          { label: "Source", value: data.sourceType },
          {
            label: "File / Input Size",
            value: `${data.byteLength ?? 0} bytes`,
          },
          { label: "Magic-Byte Signature", value: data.signature },
          { label: "SHA-256 (Recommended)", value: data.sha256 },
          { label: "SHA-1 (Legacy)", value: data.sha1 },
          { label: "MD5 (Legacy IOC)", value: data.md5 },
          { label: "SHA-512", value: data.sha512 },
        ]}
      />
    );
  }

  if (slug === "ssl-certificate-checker") {
    return (
      <div className="space-y-4">
        <KeyValueGrid
          entries={[
            { label: "Hostname", value: data.hostname },
            { label: "Chain Trusted", value: data.authorized ? "Yes" : "No" },
            { label: "TLS Protocol", value: data.protocol },
            { label: "Cipher", value: data.cipher?.name },
            { label: "Valid From", value: data.validFrom },
            { label: "Valid To", value: data.validTo },
            { label: "Days Remaining", value: data.daysRemaining },
            { label: "SHA-256 Fingerprint", value: data.fingerprint256 },
            {
              label: "Resolved IPs",
              value: (data.resolvedIps ?? []).join(", "),
            },
          ]}
        />
        {Array.isArray(data.subjectAltNames) &&
          data.subjectAltNames.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Subject Alternative Names ({data.subjectAltNames.length})
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.subjectAltNames.slice(0, 40).map((san: string) => (
                  <Badge
                    key={san}
                    variant="outline"
                    className="font-mono text-xs"
                  >
                    {san}
                  </Badge>
                ))}
              </div>
            </div>
          )}
      </div>
    );
  }

  if (slug === "http-header-checker" || slug === "website-technology-checker") {
    return (
      <div className="space-y-4">
        <KeyValueGrid
          entries={[
            { label: "Final URL", value: data.finalUrl },
            {
              label: "HTTP Status",
              value: `${data.status} ${data.statusText ?? ""}`,
            },
            {
              label: "Security Headers",
              value: `${data.securityScore ?? 0}/6`,
            },
            { label: "Redirect Hops", value: data.redirectChain?.length ?? 0 },
            { label: "Page Title", value: data.metadata?.title },
            { label: "Canonical URL", value: data.metadata?.canonicalUrl },
          ]}
        />

        {Array.isArray(data.technologies) && data.technologies.length > 0 && (
          <div className="space-y-2">
            <p className="text-xs font-medium text-muted-foreground">
              Passive Technology Detections
            </p>
            <div className="flex flex-wrap gap-2">
              {data.technologies.map((tech: any) => (
                <Badge key={tech.name} variant="secondary">
                  {tech.name} ({tech.category})
                </Badge>
              ))}
            </div>
          </div>
        )}

        {Array.isArray(data.securityHeaders) && (
          <div className="grid gap-2 sm:grid-cols-2">
            {data.securityHeaders.map((item: any) => (
              <div
                key={item.header}
                className="flex items-start justify-between gap-2 rounded-md border p-2.5 text-xs"
              >
                <div className="min-w-0">
                  <p className="font-mono font-medium">{item.header}</p>
                  <p className="truncate text-muted-foreground">
                    {item.value || item.recommendation}
                  </p>
                </div>
                <Badge variant={item.present ? "default" : "outline"}>
                  {item.present ? "Present" : "Missing"}
                </Badge>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (slug === "username-search") {
    const gh = data.githubPublicProfile;
    return (
      <div className="space-y-4">
        {gh?.checked && (
          <div className="rounded-lg border bg-muted/30 p-4">
            <p className="text-xs font-medium text-muted-foreground">
              GitHub Official Public API
            </p>
            {gh.exists ? (
              <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="font-semibold">
                    {gh.name || gh.login} (@{gh.login})
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {gh.bio || "No bio"} · {gh.publicRepos ?? 0} public repos ·{" "}
                    {gh.followers ?? 0} followers
                  </p>
                </div>
                {gh.profileUrl && (
                  <a
                    href={gh.profileUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    View GitHub <ExternalLink className="size-3.5" />
                  </a>
                )}
              </div>
            ) : (
              <p className="mt-1 text-xs text-muted-foreground">
                {gh.note || "No public GitHub account found."}
              </p>
            )}
          </div>
        )}

        {Array.isArray(data.platformLinks) && (
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {data.platformLinks.map((item: any) => (
              <a
                key={item.platform}
                href={item.url}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between rounded-lg border p-3 text-xs transition hover:bg-muted/50"
              >
                <div>
                  <p className="font-medium">{item.platform}</p>
                  <p className="text-muted-foreground">{item.category}</p>
                </div>
                <ExternalLink className="size-3.5 text-muted-foreground" />
              </a>
            ))}
          </div>
        )}
      </div>
    );
  }

  if (slug === "dns-lookup") {
    const records = data.records ?? {};
    return (
      <div className="space-y-4">
        <KeyValueGrid
          entries={[
            { label: "A Records", value: (records.A ?? []).join(", ") },
            { label: "AAAA Records", value: (records.AAAA ?? []).join(", ") },
            { label: "NS Records", value: (records.NS ?? []).join(", ") },
            {
              label: "MX Records",
              value: (records.MX ?? [])
                .map((m: any) => `${m.priority} ${m.exchange}`)
                .join(", "),
            },
            { label: "SPF Policy", value: data.spf?.allQualifier ?? "None" },
            { label: "DMARC Policy", value: data.dmarc?.policy ?? "None" },
          ]}
        />
      </div>
    );
  }

  if (slug === "domain-lookup") {
    return (
      <div className="space-y-4">
        <KeyValueGrid
          entries={[
            { label: "Domain", value: data.domain },
            { label: "Registrar", value: data.rdap?.registrar },
            { label: "Registered", value: data.rdap?.events?.registeredAt },
            { label: "Expires", value: data.rdap?.events?.expiresAt },
            { label: "DNSSEC", value: data.rdap?.dnssecSigned },
            {
              label: "IPv4 (A)",
              value: (data.dns?.records?.A ?? []).join(", "),
            },
            {
              label: "Nameservers",
              value: (data.dns?.records?.NS ?? []).join(", "),
            },
            {
              label: "CT Subdomains",
              value: data.ct?.subdomains?.length ?? 0,
            },
          ]}
        />
        {Array.isArray(data.ct?.subdomains) &&
          data.ct.subdomains.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-medium text-muted-foreground">
                Passive Certificate Transparency Hostnames (up to 100)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {data.ct.subdomains.slice(0, 30).map((sub: string) => (
                  <Badge
                    key={sub}
                    variant="outline"
                    className="font-mono text-xs"
                  >
                    {sub}
                  </Badge>
                ))}
              </div>
            </div>
          )}
      </div>
    );
  }

  if (slug === "ip-lookup") {
    return (
      <KeyValueGrid
        entries={[
          { label: "IP Address", value: data.ip },
          { label: "Version", value: `IPv${data.version}` },
          { label: "Scope", value: data.scope },
          { label: "Network Name", value: data.rdap?.name },
          { label: "Country (Registry)", value: data.rdap?.country },
          { label: "CIDR", value: (data.rdap?.cidr ?? []).join(", ") },
          { label: "Range Start", value: data.rdap?.startAddress },
          { label: "Range End", value: data.rdap?.endAddress },
          {
            label: "Reverse DNS (PTR)",
            value: (data.reverseDns ?? []).join(", "),
          },
        ]}
      />
    );
  }

  if (slug === "email-validator") {
    return (
      <KeyValueGrid
        entries={[
          { label: "Email", value: data.email },
          { label: "Domain", value: data.domain },
          {
            label: "Disposable Provider",
            value: data.disposableDomain ? "Yes" : "No",
          },
          { label: "Role Account", value: data.roleAccount ? "Yes" : "No" },
          { label: "MX Present", value: data.hasMx ? "Yes" : "No" },
          { label: "SPF", value: data.spf?.allQualifier ?? "None" },
          { label: "DMARC Policy", value: data.dmarc?.policy ?? "None" },
        ]}
      />
    );
  }

  if (slug === "whois-lookup") {
    return (
      <KeyValueGrid
        entries={[
          { label: "Domain", value: data.domain },
          { label: "Registrar", value: data.registrar },
          { label: "Handle", value: data.handle },
          { label: "Registered", value: data.events?.registeredAt },
          { label: "Expires", value: data.events?.expiresAt },
          { label: "Last Changed", value: data.events?.lastChangedAt },
          { label: "DNSSEC Signed", value: data.dnssecSigned },
          { label: "Nameservers", value: (data.nameservers ?? []).join(", ") },
          { label: "EPP Statuses", value: (data.status ?? []).join(", ") },
        ]}
      />
    );
  }

  if (slug === "url-analyzer") {
    return (
      <KeyValueGrid
        entries={[
          { label: "Normalized URL", value: data.parsed?.normalizedUrl },
          { label: "Defanged URL", value: data.parsed?.defangedUrl },
          { label: "Final URL", value: data.finalUrl },
          { label: "Final Defanged", value: data.finalDefangedUrl },
          { label: "HTTP Status", value: data.status },
          { label: "Redirect Hops", value: data.redirectChain?.length ?? 0 },
          { label: "Resolved IPs", value: (data.resolvedIps ?? []).join(", ") },
          { label: "Page Title", value: data.pageTitle },
        ]}
      />
    );
  }

  return null;
}
