import { isIP } from "node:net";
import { AppError } from "@/lib/errors";
import { parseAndDefangUrl, refangText } from "@/lib/osint/client-tools";
import { runCtProvider } from "@/lib/osint/providers/ct.provider";
import {
  runDnsProvider,
  runReverseDnsProvider,
} from "@/lib/osint/providers/dns.provider";
import { runEmailProvider } from "@/lib/osint/providers/email.provider";
import { runHttpProvider } from "@/lib/osint/providers/http.provider";
import {
  runRdapDomainProvider,
  runRdapIpProvider,
} from "@/lib/osint/providers/rdap.provider";
import { runTlsProvider } from "@/lib/osint/providers/tls.provider";
import { runUsernameProvider } from "@/lib/osint/providers/username.provider";
import { getToolBySlug } from "@/lib/osint/registry";
import type {
  ToolExecutionResult,
  ToolSourceAttribution,
} from "@/lib/osint/types";
import {
  isBlockedHostname,
  isPrivateOrReservedIp,
  validatePublicUrl,
} from "@/lib/security/ssrf";

function extractPublicHostname(rawTarget: string): string {
  const refanged = refangText(rawTarget).trim();
  const withoutProtocol = refanged
    .replace(/^https?:\/\//i, "")
    .split("/")[0]
    .split("?")[0]
    .split("#")[0]
    .split(":")[0]
    .toLowerCase()
    .replace(/\.$/, "");

  if (
    !withoutProtocol ||
    withoutProtocol.length > 253 ||
    isBlockedHostname(withoutProtocol) ||
    !withoutProtocol.includes(".") ||
    !/^[a-z0-9.-]+$/.test(withoutProtocol)
  ) {
    throw new AppError(
      "VALIDATION_ERROR",
      "Enter a valid public domain name (e.g. example.com).",
    );
  }

  return withoutProtocol;
}

function normalizeTargetUrl(rawTarget: string): string {
  const refanged = refangText(rawTarget).trim();
  const candidate = /^https?:\/\//i.test(refanged)
    ? refanged
    : `https://${refanged}`;
  return validatePublicUrl(candidate).toString();
}

export async function executeServerTool(
  toolSlug: string,
  rawTarget: string,
): Promise<ToolExecutionResult> {
  const tool = getToolBySlug(toolSlug);
  if (!tool) {
    throw new AppError("NOT_FOUND", `OSINT tool '${toolSlug}' was not found.`);
  }

  if (tool.executionMode === "client") {
    throw new AppError(
      "VALIDATION_ERROR",
      `Tool '${tool.name}' runs locally in the browser.`,
    );
  }

  const parsed = tool.inputSchema.safeParse({ target: rawTarget });
  if (!parsed.success) {
    throw new AppError(
      "VALIDATION_ERROR",
      parsed.error.issues[0]?.message || "Invalid tool input.",
    );
  }

  const targetInput = (parsed.data as { target: string }).target;
  const startedAt = Date.now();
  const warnings: string[] = [];
  const sources: ToolSourceAttribution[] = [];

  if (tool.slug === "domain-lookup") {
    const domain = extractPublicHostname(targetInput);
    const [rdap, dns, ct] = await Promise.all([
      runRdapDomainProvider(domain),
      runDnsProvider(domain),
      runCtProvider(domain),
    ]);

    sources.push(
      { name: "RDAP Registry Bootstrap", type: "rdap", url: rdap.rdapUrl },
      { name: "Authoritative DNS Resolver", type: "dns" },
      {
        name: "crt.sh Certificate Transparency",
        type: "ct",
        url: `https://crt.sh/?q=${encodeURIComponent(domain)}`,
      },
    );

    if (!rdap.available && rdap.note) warnings.push(rdap.note);
    if (!ct.available && ct.note) warnings.push(ct.note);

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: domain,
      status:
        rdap.available || dns.records.A.length > 0 ? "success" : "partial",
      summary: `Domain ${domain}: ${dns.records.A.length} IPv4, ${dns.records.MX.length} MX, ${ct.subdomains.length} CT hostnames observed.`,
      data: { domain, rdap, dns, ct },
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (tool.slug === "dns-lookup") {
    const hostname = extractPublicHostname(targetInput);
    const dns = await runDnsProvider(hostname);
    sources.push({ name: "DNS Resolver", type: "dns" });
    warnings.push(...dns.spf.warnings, ...dns.dmarc.warnings);

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: hostname,
      status: "success",
      summary: `Resolved ${dns.records.A.length} A, ${dns.records.AAAA.length} AAAA, ${dns.records.MX.length} MX, and ${dns.records.TXT.length} TXT records for ${hostname}.`,
      data: dns as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (tool.slug === "whois-lookup") {
    const domain = extractPublicHostname(targetInput);
    const rdap = await runRdapDomainProvider(domain);
    sources.push({
      name: "RDAP Registry Bootstrap",
      type: "rdap",
      url: rdap.rdapUrl,
    });
    if (!rdap.available && rdap.note) warnings.push(rdap.note);

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: domain,
      status: rdap.available ? "success" : "partial",
      summary: rdap.available
        ? `RDAP record loaded for ${domain} (Registrar: ${rdap.registrar ?? "Redacted / Unknown"}).`
        : `RDAP record unavailable for ${domain}.`,
      data: rdap as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (tool.slug === "ip-lookup") {
    const ip = targetInput.trim().replace(/^\[|\]$/g, "");
    const version = isIP(ip);
    if (version === 0) {
      throw new AppError(
        "VALIDATION_ERROR",
        "Enter a valid IPv4 or IPv6 address.",
      );
    }

    const isPrivate = isPrivateOrReservedIp(ip);
    if (isPrivate) {
      sources.push({ name: "Local RFC/IANA Range Classifier", type: "local" });
      return {
        toolId: tool.id,
        toolName: tool.name,
        category: tool.category,
        input: ip,
        status: "success",
        summary: `${ip} is a private, loopback, or reserved IPv${version} address. External registry queries were skipped.`,
        data: {
          ip,
          version,
          scope: "private_or_reserved",
          reverseDns: [],
          rdap: null,
        },
        sources,
        warnings: [
          "Private/reserved IP addresses are not routed on the public internet.",
        ],
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - startedAt,
        disclaimer:
          "IP ownership and country codes reflect operator registry data, not verified physical user location.",
      };
    }

    const [rdap, reverseDns] = await Promise.all([
      runRdapIpProvider(ip),
      runReverseDnsProvider(ip),
    ]);

    sources.push(
      { name: "RDAP IP Registry", type: "rdap", url: rdap.rdapUrl },
      { name: "Reverse PTR DNS", type: "dns" },
    );
    if (!rdap.available && rdap.note) warnings.push(rdap.note);

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: ip,
      status: rdap.available ? "success" : "partial",
      summary: `IPv${version} ${ip}${rdap.name ? ` · Network: ${rdap.name}` : ""}${rdap.country ? ` (${rdap.country})` : ""}.`,
      data: {
        ip,
        version,
        scope: "public",
        reverseDns,
        rdap,
      },
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
      disclaimer:
        "Approximate network registration region only; does not represent verified physical location.",
    };
  }

  if (tool.slug === "ssl-certificate-checker") {
    const hostname = extractPublicHostname(targetInput);
    const tlsInfo = await runTlsProvider(hostname);
    sources.push({ name: "Live TLS Handshake (Port 443)", type: "tls" });
    if (!tlsInfo.authorized) {
      warnings.push(
        `Certificate chain not trusted by default store: ${tlsInfo.authorizationError ?? "untrusted"}`,
      );
    }

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: hostname,
      status: "success",
      summary: `TLS ${tlsInfo.protocol ?? "unknown"} · ${tlsInfo.authorized ? "Valid chain" : "Untrusted chain"} · ${tlsInfo.daysRemaining ?? "?"} days remaining.`,
      data: tlsInfo as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (
    tool.slug === "http-header-checker" ||
    tool.slug === "website-technology-checker"
  ) {
    const url = normalizeTargetUrl(targetInput);
    const inspection = await runHttpProvider(url, {
      includeDiscoveryFiles: tool.slug === "website-technology-checker",
    });

    sources.push({
      name: "SSRF-Hardened HTTP Inspector",
      type: "http",
      url: inspection.finalUrl,
    });
    if (inspection.truncatedBody) {
      warnings.push("Response body exceeded 1.5 MB and was truncated safely.");
    }

    const summary =
      tool.slug === "http-header-checker"
        ? `HTTP ${inspection.status} at ${inspection.finalUrl} · Security headers: ${inspection.securityScore}/6.`
        : `HTTP ${inspection.status} · ${inspection.technologies.length} passive technologies identified.`;

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: url,
      status: "success",
      summary,
      data: inspection as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (tool.slug === "email-validator") {
    const emailData = await runEmailProvider(targetInput);
    sources.push(
      { name: "RFC Syntax & Disposable Check", type: "local" },
      { name: "DNS MX / SPF / DMARC Resolver", type: "dns" },
    );
    warnings.push(...emailData.spf.warnings, ...emailData.dmarc.warnings);
    if (emailData.disposableDomain) {
      warnings.push(
        "Domain is listed in the disposable/temporary email provider set.",
      );
    }

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: emailData.email,
      status: "success",
      summary: `${emailData.email} · MX: ${emailData.hasMx ? "Present" : "Missing"} · Disposable: ${emailData.disposableDomain ? "Yes" : "No"}.`,
      data: emailData as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
      disclaimer: emailData.disclaimer,
    };
  }

  if (tool.slug === "url-analyzer") {
    const parsedUrl = parseAndDefangUrl(targetInput);
    validatePublicUrl(parsedUrl.normalizedUrl);
    const inspection = await runHttpProvider(parsedUrl.normalizedUrl, {
      includeDiscoveryFiles: false,
    });

    sources.push(
      { name: "URL Parser & Defanger", type: "local" },
      {
        name: "Safe Redirect Inspector",
        type: "http",
        url: inspection.finalUrl,
      },
    );

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: parsedUrl.normalizedUrl,
      status: "success",
      summary: `Status ${inspection.status} · ${inspection.redirectChain.length} redirect hop(s) · Final host: ${new URL(inspection.finalUrl).hostname}.`,
      data: {
        parsed: parsedUrl,
        finalUrl: inspection.finalUrl,
        finalDefangedUrl: parseAndDefangUrl(inspection.finalUrl).defangedUrl,
        status: inspection.status,
        redirectChain: inspection.redirectChain,
        resolvedIps: inspection.resolvedIps,
        pageTitle: inspection.metadata?.title ?? null,
      },
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
    };
  }

  if (tool.slug === "username-search") {
    const usernameData = await runUsernameProvider(targetInput);
    sources.push(
      {
        name: "GitHub Public REST API",
        type: "api",
        url: "https://api.github.com",
      },
      { name: "Public Platform Pivot Generator", type: "local" },
    );

    return {
      toolId: tool.id,
      toolName: tool.name,
      category: tool.category,
      input: usernameData.username,
      status: "success",
      summary: `Generated ${usernameData.platformLinks.length} platform profile pivots for @${usernameData.username}${usernameData.githubPublicProfile.exists ? " (Public GitHub profile verified)" : ""}.`,
      data: usernameData as unknown as Record<string, unknown>,
      sources,
      warnings,
      collectedAt: new Date().toISOString(),
      durationMs: Date.now() - startedAt,
      disclaimer: usernameData.disclaimer,
    };
  }

  throw new AppError("NOT_FOUND", `Unsupported server tool '${toolSlug}'.`);
}
