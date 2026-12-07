import { z } from "zod";
import type { ToolCategory, ToolDefinition } from "./types";

const domainSchema = z.object({
  target: z
    .string()
    .trim()
    .min(3, "Enter a valid domain name (e.g. example.com).")
    .max(253, "Domain name is too long."),
});

const ipSchema = z.object({
  target: z
    .string()
    .trim()
    .min(3, "Enter an IPv4 or IPv6 address.")
    .max(64, "IP address is too long."),
});

const urlOrDomainSchema = z.object({
  target: z
    .string()
    .trim()
    .min(3, "Enter a URL or domain name.")
    .max(2048, "Input exceeds maximum length."),
});

const emailSchema = z.object({
  target: z
    .string()
    .trim()
    .email("Enter a valid email address (e.g. analyst@example.com).")
    .max(320, "Email address is too long."),
});

const usernameSchema = z.object({
  target: z
    .string()
    .trim()
    .min(1, "Enter a username handle.")
    .max(40, "Username cannot exceed 40 characters.")
    .regex(
      /^[a-zA-Z0-9._-]+$/,
      "Username may only contain letters, numbers, dots, underscores, and hyphens.",
    ),
});

const genericStringSchema = z.object({
  target: z.string().trim().min(1, "Input is required.").max(4096),
});

export const TOOL_CATEGORIES: ToolCategory[] = [
  "Domain Intelligence",
  "DNS Intelligence",
  "IP Intelligence",
  "SSL/TLS",
  "Website Intelligence",
  "Email Intelligence",
  "URL Intelligence",
  "Username Intelligence",
  "Search Intelligence",
  "Cryptocurrency",
  "Phone Intelligence",
  "File Analysis",
  "Research Utilities",
];

export const OSINT_TOOLS: ToolDefinition[] = [
  {
    id: "domain-lookup",
    slug: "domain-lookup",
    name: "Domain Intelligence Lookup",
    shortName: "Domain Lookup",
    description:
      "Inspect RDAP registration metadata, authoritative DNS records, email security posture, and passive Certificate Transparency subdomains for any public domain.",
    category: "Domain Intelligence",
    inputSchema: domainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Public Domain Name",
    inputPlaceholder: "example.com",
    inputHelper:
      "Enter a root domain or hostname without protocol (e.g. cloudflare.com).",
    seoTitle:
      "Domain Intelligence Lookup — RDAP, DNS & Subdomains | OSINT Engine",
    seoDescription:
      "Run passive domain intelligence lookups including RDAP registration details, DNS records, SPF/DMARC checks, and Certificate Transparency subdomains.",
    whatItDoes:
      "Aggregates public registration data (RDAP), authoritative DNS records, and Certificate Transparency log entries into a single domain intelligence brief.",
    howItWorks:
      "The server orchestrator validates the domain against SSRF rules, queries public RDAP endpoints, resolves DNS resource records, and inspects crt.sh certificate logs passively.",
    supportedInputs: [
      "Root domains (e.g. example.com)",
      "Subdomains (automatically normalized to hostname)",
      "URLs (protocol and path stripped automatically)",
    ],
    limitations: [
      "WHOIS/RDAP privacy redaction hides individual registrant contact details under GDPR and registrar privacy policies.",
      "Certificate Transparency only shows subdomains for which public TLS certificates were logged.",
    ],
    sampleInput: "example.com",
    sampleOutput: {
      domain: "example.com",
      rdap: {
        registrar: "RESERVED-Internet Assigned Numbers Authority",
        createdAt: "1995-08-14T04:00:00Z",
        expiresAt: "2026-08-13T04:00:00Z",
      },
      dnsSummary: {
        a: ["93.184.215.14"],
        ns: ["a.iana-servers.net", "b.iana-servers.net"],
      },
      passiveSubdomainsCount: 4,
    },
    faqs: [
      {
        question: "Is passive domain lookup intrusive?",
        answer:
          "No. It queries public RDAP registries, standard DNS resolvers, and Certificate Transparency logs without scanning ports or touching private endpoints.",
      },
      {
        question: "Why are registrant names redacted?",
        answer:
          "Most registrars redact personal registrant fields in public RDAP responses to comply with privacy regulations such as GDPR.",
      },
    ],
    relatedSlugs: ["dns-lookup", "whois-lookup", "ssl-certificate-checker"],
  },
  {
    id: "dns-lookup",
    slug: "dns-lookup",
    name: "DNS Record & Email Auth Inspector",
    shortName: "DNS Lookup",
    description:
      "Resolve A, AAAA, MX, TXT, NS, CNAME, SOA, and CAA records alongside parsed SPF and DMARC mail authentication policies.",
    category: "DNS Intelligence",
    inputSchema: domainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Domain or Hostname",
    inputPlaceholder: "github.com",
    inputHelper:
      "Enter a hostname to query authoritative DNS records and mail policies.",
    seoTitle: "DNS Record Lookup & SPF/DMARC Inspector | OSINT Engine",
    seoDescription:
      "Query A, AAAA, MX, TXT, NS, CNAME, SOA, and CAA DNS records and inspect parsed SPF and DMARC authentication policies online.",
    whatItDoes:
      "Performs live DNS resolution across common resource record types and parses TXT and _dmarc records to evaluate mail spoofing defenses.",
    howItWorks:
      "Executes parallel, timeout-bounded DNS lookups via Node DNS resolvers and parses SPF mechanisms and DMARC tags locally.",
    supportedInputs: [
      "Apex domains (example.com)",
      "Mail or service subdomains (mail.example.com)",
    ],
    limitations: [
      "Results reflect the resolver view at execution time and may vary with DNS TTL caching.",
      "DKIM selectors cannot be enumerated generically without knowing the selector name.",
    ],
    sampleInput: "example.com",
    sampleOutput: {
      hostname: "example.com",
      records: {
        A: ["93.184.215.14"],
        MX: [{ exchange: ".", priority: 0 }],
        TXT: ["v=spf1 -all"],
      },
      spf: { present: true, allQualifier: "fail (-all)" },
      dmarc: { present: false, policy: null },
    },
    faqs: [
      {
        question: "What does SPF -all mean?",
        answer:
          "An SPF record ending in -all instructs receiving mail servers to fail emails sent from IP addresses not explicitly listed in the policy.",
      },
      {
        question: "Why check CAA records?",
        answer:
          "Certification Authority Authorization (CAA) records specify which Certificate Authorities are permitted to issue TLS certificates for a domain.",
      },
    ],
    relatedSlugs: ["domain-lookup", "email-validator", "whois-lookup"],
  },
  {
    id: "whois-lookup",
    slug: "whois-lookup",
    name: "WHOIS & RDAP Registration Lookup",
    shortName: "WHOIS / RDAP",
    description:
      "Retrieve structured RDAP domain registration records, registrar details, lifecycle dates, EPP status codes, and nameservers.",
    category: "Domain Intelligence",
    inputSchema: domainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Domain Name",
    inputPlaceholder: "iana.org",
    inputHelper:
      "Enter a registered domain name to inspect RDAP registration data.",
    seoTitle: "WHOIS & RDAP Domain Registration Lookup | OSINT Engine",
    seoDescription:
      "Look up structured RDAP domain registration data including registrar, creation date, expiration date, EPP status codes, and nameservers.",
    whatItDoes:
      "Fetches standardized JSON registration metadata via the Registration Data Access Protocol (RDAP), the modern successor to port-43 WHOIS.",
    howItWorks:
      "Queries rdap.org bootstrap services for the domain and normalizes registrar entities, lifecycle timestamps, and DNSSEC flags.",
    supportedInputs: [
      "Public domains with supported TLDs (e.g. .com, .org, .net, .io, .dev)",
    ],
    limitations: [
      "Some country-code TLDs (ccTLDs) do not yet publish public RDAP bootstrap endpoints.",
      "Personal registrant contact details are typically redacted by registrars.",
    ],
    sampleInput: "iana.org",
    sampleOutput: {
      domain: "iana.org",
      registrar: "Public Interest Registry",
      status: ["client delete prohibited", "client transfer prohibited"],
      dnssecSigned: true,
    },
    faqs: [
      {
        question: "How is RDAP different from legacy WHOIS?",
        answer:
          "RDAP returns structured, machine-readable JSON over HTTPS with standardized schemas and clearer privacy redaction rules compared to unstructured text WHOIS.",
      },
    ],
    relatedSlugs: ["domain-lookup", "dns-lookup", "ip-lookup"],
  },
  {
    id: "ip-lookup",
    slug: "ip-lookup",
    name: "IP Address Intelligence Lookup",
    shortName: "IP Lookup",
    description:
      "Analyze public IPv4 and IPv6 addresses using RDAP network ownership, CIDR allocation ranges, reverse DNS PTR hostnames, and IP classification.",
    category: "IP Intelligence",
    inputSchema: ipSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "IPv4 or IPv6 Address",
    inputPlaceholder: "1.1.1.1",
    inputHelper:
      "Enter a public IPv4 or IPv6 address (private/loopback ranges are identified locally without external queries).",
    seoTitle: "IP Address Intelligence & RDAP Network Lookup | OSINT Engine",
    seoDescription:
      "Inspect public IPv4 and IPv6 network ranges, RIR ownership via RDAP, reverse DNS PTR records, and address classification.",
    whatItDoes:
      "Identifies network ownership, CIDR netblock allocation, Regional Internet Registry (RIR) metadata, and reverse DNS hostnames for public IP addresses.",
    howItWorks:
      "Classifies the IP first to prevent querying private/reserved ranges externally, then queries RDAP IP registries and reverse PTR DNS records.",
    supportedInputs: [
      "Public IPv4 addresses (e.g. 8.8.8.8)",
      "Public IPv6 addresses (e.g. 2606:4700:4700::1111)",
    ],
    limitations: [
      "IP registration data reflects network operators/ISPs, not physical street addresses of end users.",
      "Reverse DNS PTR records only appear if the IP operator published one.",
    ],
    sampleInput: "1.1.1.1",
    sampleOutput: {
      ip: "1.1.1.1",
      version: 4,
      scope: "public",
      cidr: "1.1.1.0/24",
      networkName: "APNIC-LABS",
      country: "AU",
      reverseDns: ["one.one.one.one"],
    },
    faqs: [
      {
        question: "Does IP lookup show exact physical location?",
        answer:
          "No. Registry country codes and IP geolocation only indicate approximate network routing or administrative registration, never verified physical location.",
      },
    ],
    relatedSlugs: ["domain-lookup", "dns-lookup", "http-header-checker"],
  },
  {
    id: "ssl-certificate-checker",
    slug: "ssl-certificate-checker",
    name: "SSL/TLS Certificate Inspector",
    shortName: "SSL/TLS Checker",
    description:
      "Inspect live TLS handshake protocol, cipher suite, certificate subject, issuer, SAN entries, SHA-256 fingerprint, and expiration status.",
    category: "SSL/TLS",
    inputSchema: domainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "HTTPS Domain or Hostname",
    inputPlaceholder: "osintengine.space",
    inputHelper: "Enter a public hostname serving HTTPS on port 443.",
    seoTitle: "SSL/TLS Certificate & SAN Inspector | OSINT Engine",
    seoDescription:
      "Check SSL/TLS certificate chains, Subject Alternative Names (SAN), SHA-256 fingerprints, cipher suites, and expiration dates.",
    whatItDoes:
      "Establishes a validated TLS connection on port 443 to inspect the presented certificate, Subject Alternative Names, issuer chain, and TLS protocol version.",
    howItWorks:
      "Resolves the hostname safely with SSRF checks, connects via TLS with SNI enabled, and reads peer certificate metadata without trusting unverified certificates blindly.",
    supportedInputs: ["Public hostnames with HTTPS enabled (e.g. github.com)"],
    limitations: [
      "Only inspects standard HTTPS port 443.",
      "Private or internal hosts are blocked by SSRF protections.",
    ],
    sampleInput: "example.com",
    sampleOutput: {
      hostname: "example.com",
      authorized: true,
      protocol: "TLSv1.3",
      issuer: "DigiCert Global G2 TLS RSA SHA256 2020 CA1",
      sanCount: 8,
    },
    faqs: [
      {
        question: "Why are SAN entries useful in OSINT?",
        answer:
          "Subject Alternative Name (SAN) lists reveal other domains and subdomains sharing the same TLS certificate and often the same infrastructure.",
      },
    ],
    relatedSlugs: [
      "domain-lookup",
      "http-header-checker",
      "website-technology-checker",
    ],
  },
  {
    id: "http-header-checker",
    slug: "http-header-checker",
    name: "HTTP Headers & Security Audit",
    shortName: "HTTP Headers",
    description:
      "Inspect HTTP response headers, status codes, redirect chains, cookie security flags, and security header posture (CSP, HSTS, XFO).",
    category: "Website Intelligence",
    inputSchema: urlOrDomainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Website URL or Domain",
    inputPlaceholder: "https://example.com",
    inputHelper: "Enter a public HTTP or HTTPS URL (or domain name).",
    seoTitle: "HTTP Security Headers & Redirect Chain Checker | OSINT Engine",
    seoDescription:
      "Analyze HTTP response headers, HSTS, Content-Security-Policy, cookie flags, and safe redirect chains for any public website.",
    whatItDoes:
      "Fetches a public URL through an SSRF-hardened client, captures all response headers, evaluates key security headers, and records every redirect hop.",
    howItWorks:
      "Validates every redirect destination against DNS rebinding and private IP blocks before reading response headers and Set-Cookie attributes.",
    supportedInputs: [
      "Public HTTP/HTTPS URLs",
      "Domain names (defaults to HTTPS)",
    ],
    limitations: [
      "Only public ports 80 and 443 are permitted.",
      "Some sites behind strict bot protection may return challenge responses.",
    ],
    sampleInput: "https://example.com",
    sampleOutput: {
      finalUrl: "https://example.com/",
      status: 200,
      securityScore: "4/6 headers present",
      redirects: 0,
    },
    faqs: [
      {
        question: "Which security headers are evaluated?",
        answer:
          "Strict-Transport-Security, Content-Security-Policy, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and Permissions-Policy.",
      },
    ],
    relatedSlugs: [
      "website-technology-checker",
      "url-analyzer",
      "ssl-certificate-checker",
    ],
  },
  {
    id: "website-technology-checker",
    slug: "website-technology-checker",
    name: "Website Metadata & Tech Stack Checker",
    shortName: "Website Tech",
    description:
      "Passively detect frameworks, CMS platforms, CDNs, analytics tags, HTML meta tags, Open Graph cards, robots.txt, and sitemap presence.",
    category: "Website Intelligence",
    inputSchema: urlOrDomainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Website URL or Domain",
    inputPlaceholder: "https://nextjs.org",
    inputHelper:
      "Enter a public URL to inspect HTML metadata and passive technology fingerprints.",
    seoTitle: "Website Technology & Metadata Checker | OSINT Engine",
    seoDescription:
      "Identify website frameworks, CMS platforms, CDNs, Open Graph metadata, robots.txt, and sitemap.xml passively.",
    whatItDoes:
      "Examines publicly served HTML, response headers, robots.txt, and sitemap.xml to identify visible technologies and structured metadata.",
    howItWorks:
      "Uses safeFetch with bounded response sizes to inspect HTML meta tags, script references, and HTTP server headers without active scanning.",
    supportedInputs: ["Public website URLs", "Domain names"],
    limitations: [
      "Only detects technologies with observable client-side or header signatures.",
      "Sites that render solely via authenticated APIs may expose fewer markers.",
    ],
    sampleInput: "https://example.com",
    sampleOutput: {
      title: "Example Domain",
      technologies: [{ name: "Cloudflare / Edge Cache", category: "CDN" }],
      hasRobotsTxt: false,
      hasSitemap: false,
    },
    faqs: [
      {
        question: "Does this perform vulnerability scanning?",
        answer:
          "No. It performs strictly passive response inspection of publicly served web pages and standard discovery files.",
      },
    ],
    relatedSlugs: [
      "http-header-checker",
      "domain-lookup",
      "ssl-certificate-checker",
    ],
  },
  {
    id: "email-validator",
    slug: "email-validator",
    name: "Email Domain & Auth Validator",
    shortName: "Email Validator",
    description:
      "Validate email format, check disposable domain lists, inspect domain MX mail servers, and parse SPF and DMARC policies.",
    category: "Email Intelligence",
    inputSchema: emailSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Email Address",
    inputPlaceholder: "security@example.com",
    inputHelper:
      "Enter an email address to validate syntax and check domain mail infrastructure.",
    seoTitle: "Email Domain Validator & MX/SPF/DMARC Analyzer | OSINT Engine",
    seoDescription:
      "Validate email syntax, detect disposable email domains, and inspect MX, SPF, and DMARC DNS configuration passively.",
    whatItDoes:
      "Checks email formatting, compares the domain against known disposable email providers, and queries DNS MX, SPF, and DMARC records.",
    howItWorks:
      "Extracts the domain part of the address and runs passive DNS lookups without ever connecting to an SMTP mailbox or sending verification probes.",
    supportedInputs: ["Standard email addresses (user@domain.tld)"],
    limitations: [
      "Does not probe SMTP mailboxes (VRFY/RCPT) or verify whether an individual inbox exists.",
      "Disposable domain detection uses a curated list and may not cover brand-new throwaway domains.",
    ],
    sampleInput: "contact@github.com",
    sampleOutput: {
      email: "contact@github.com",
      domain: "github.com",
      disposable: false,
      hasMx: true,
      spfPresent: true,
      dmarcPolicy: "reject",
    },
    faqs: [
      {
        question: "Does this send an email or touch the mailbox?",
        answer:
          "Never. All checks are strictly passive syntax and DNS checks on the domain.",
      },
    ],
    relatedSlugs: ["dns-lookup", "domain-lookup", "username-search"],
  },
  {
    id: "url-analyzer",
    slug: "url-analyzer",
    name: "URL Parser, Defanger & Redirect Analyzer",
    shortName: "URL Analyzer",
    description:
      "Parse URL components, safely expand HTTP redirect chains with SSRF protection, inspect query parameters, and generate defanged IOC notation.",
    category: "URL Intelligence",
    inputSchema: urlOrDomainSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "URL (Supports Defanged Format)",
    inputPlaceholder: "hxxps://example[.]com/path?utm_source=test",
    inputHelper:
      "Paste a normal or defanged URL (hxxps://, [.]) to normalize, inspect redirects, and analyze parameters.",
    seoTitle: "URL Redirect Analyzer, Parser & Defanger | OSINT Engine",
    seoDescription:
      "Safely inspect URL redirect chains, extract query parameters, normalize defanged URLs, and generate share-safe IOC notation.",
    whatItDoes:
      "Refangs defanged indicators, parses protocol/host/query components, follows HTTP redirects safely with SSRF checks, and outputs defanged notation.",
    howItWorks:
      "Normalizes hxxp/[:] tokens, validates every redirect hop against private IP and DNS-rebinding protections, and reports the full destination chain.",
    supportedInputs: [
      "HTTP/HTTPS URLs",
      "Defanged URLs (e.g. hxxps://example[.]com)",
    ],
    limitations: [
      "JavaScript-based or meta-refresh client redirects are not executed.",
      "Redirect chains longer than 5 hops are halted safely.",
    ],
    sampleInput: "https://example.com/?ref=osint",
    sampleOutput: {
      normalizedUrl: "https://example.com/?ref=osint",
      defangedUrl: "hxxps://example[.]com/?ref=osint",
      hostname: "example.com",
      redirectCount: 0,
    },
    faqs: [
      {
        question: "Why defang URLs in investigations?",
        answer:
          "Defanging replaces characters like http and dots (hxxps://example[.]com) so analysts do not accidentally click live phishing or malware links in reports.",
      },
    ],
    relatedSlugs: [
      "http-header-checker",
      "website-technology-checker",
      "research-utilities",
    ],
  },
  {
    id: "username-search",
    slug: "username-search",
    name: "Username Profile & Handle Lookup",
    shortName: "Username Search",
    description:
      "Generate verified platform profile URLs, search engine pivot queries, and inspect official public GitHub account metadata when available.",
    category: "Username Intelligence",
    inputSchema: usernameSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "server",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Username / Handle",
    inputPlaceholder: "torvalds",
    inputHelper:
      "Enter a handle (letters, numbers, dots, underscores, hyphens) without @.",
    seoTitle: "Username OSINT Profile Pivot & Handle Lookup | OSINT Engine",
    seoDescription:
      "Generate public profile pivot URLs, exact-match search dorks, and check official public GitHub API metadata for a handle.",
    whatItDoes:
      "Creates structured profile URLs across major public developer, social, and community platforms, builds exact-match search queries, and checks GitHub's official public API.",
    howItWorks:
      "Instead of scraping gated sites or falsely guessing HTTP status codes behind login walls, it queries official public APIs (GitHub) and provides verifiable pivot links.",
    supportedInputs: [
      "Alphanumeric handles (e.g. octocat, security_researcher)",
    ],
    limitations: [
      "Presence of a link does not prove the same individual owns accounts across different platforms.",
      "Platforms without unauthenticated public APIs require manual verification via the generated profile links.",
    ],
    sampleInput: "octocat",
    sampleOutput: {
      username: "octocat",
      githubVerified: { exists: true, name: "The Octocat", publicRepos: 8 },
      profileLinksCount: 16,
    },
    faqs: [
      {
        question: "Why doesn't this scrape private social media pages?",
        answer:
          "OSINT Engine adheres to responsible OSINT practices: it uses official public APIs and generates verifiable pivot links instead of bypassing authentication or anti-bot gates.",
      },
    ],
    relatedSlugs: ["search-query-builder", "email-validator", "domain-lookup"],
  },
  {
    id: "search-query-builder",
    slug: "search-query-builder",
    name: "Search Engine OSINT Query Builder",
    shortName: "Search Dorks",
    description:
      "Build targeted Google, Bing, and DuckDuckGo search operators for public documents, subdomains, technical files, profiles, and company research.",
    category: "Search Intelligence",
    inputSchema: genericStringSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "client",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Target Domain, Organization, or Keyword",
    inputPlaceholder: "example.com",
    inputHelper:
      "Enter a domain, company name, or keyword to generate categorized OSINT search queries.",
    seoTitle: "OSINT Search Operator & Dork Query Builder | OSINT Engine",
    seoDescription:
      "Build structured Google, DuckDuckGo, and Bing OSINT search queries for domain research, public PDFs, profiles, and security disclosures.",
    whatItDoes:
      "Generates ready-to-launch search engine operator queries organized by research category with one-click copy and external search launch links.",
    howItWorks:
      "Runs entirely in your browser to assemble boolean and site-scoped operator queries without sending target keywords to third-party trackers.",
    supportedInputs: [
      "Domains (example.com)",
      "Company names",
      "Usernames or email patterns",
    ],
    limitations: [
      "Generated queries open external search engines directly; results depend on each search engine's index.",
      "Do not use search operators to access restricted or unauthorized private files.",
    ],
    sampleInput: "example.com",
    sampleOutput: {
      target: "example.com",
      categories: [
        "Domain Research",
        "Public Documents",
        "Technical Files",
        "Security Disclosures",
      ],
    },
    faqs: [
      {
        question: "Does this query builder execute automated scraping?",
        answer:
          "No. It constructs clean, transparent search queries for you to run manually in standard search engines.",
      },
    ],
    relatedSlugs: ["domain-lookup", "username-search", "url-analyzer"],
  },
  {
    id: "crypto-wallet-checker",
    slug: "crypto-wallet-checker",
    name: "Cryptocurrency Wallet Validator",
    shortName: "Crypto Validator",
    description:
      "Validate Bitcoin, Ethereum/EVM, Solana, Tron, Litecoin, and Dogecoin address formats, check EIP-55 checksums, and open public block explorers.",
    category: "Cryptocurrency",
    inputSchema: genericStringSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "client",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Wallet Address",
    inputPlaceholder: "0xde0B295669a9FD93d5F28D9Ec85E40f4cb697BAe",
    inputHelper:
      "Paste a cryptocurrency wallet address to identify probable network(s) and validate format.",
    seoTitle:
      "Cryptocurrency Wallet Address Validator & Explorer | OSINT Engine",
    seoDescription:
      "Identify blockchain networks and validate Bitcoin, Ethereum, Solana, Tron, Litecoin, and Dogecoin wallet address formats.",
    whatItDoes:
      "Performs deterministic format and character-set validation across major blockchains and generates direct links to public block explorers.",
    howItWorks:
      "Evaluates address prefixes, lengths, Base58/Bech32/hex rules, and mixed-case EVM encoding locally in your browser.",
    supportedInputs: [
      "Bitcoin (Legacy 1..., P2SH 3..., Bech32 bc1...)",
      "Ethereum / EVM (0x...)",
      "Solana, Tron (T...), Litecoin, Dogecoin",
    ],
    limitations: [
      "Format validation cannot confirm on-chain balance or prove wallet ownership without corroborated evidence.",
      "EVM addresses are shared across Ethereum, Polygon, Arbitrum, Base, and BSC.",
    ],
    sampleInput: "bc1qxy2kgdygjrsqtzq2n0yrf2493p83kkfjhx0wlh",
    sampleOutput: {
      valid: true,
      network: "Bitcoin (Bech32 SegWit)",
      format: "bech32",
    },
    faqs: [
      {
        question: "Does a valid wallet format identify the owner?",
        answer:
          "No. Public blockchain addresses are pseudonymous; ownership attribution requires independent investigative evidence.",
      },
    ],
    relatedSlugs: ["hash-generator", "research-utilities", "url-analyzer"],
  },
  {
    id: "phone-analyzer",
    slug: "phone-analyzer",
    name: "Phone Number Format & Country Analyzer",
    shortName: "Phone Analyzer",
    description:
      "Validate international phone numbers, normalize to E.164 format, and identify country calling codes and numbering regions lawfully.",
    category: "Phone Intelligence",
    inputSchema: genericStringSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "client",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "International Phone Number",
    inputPlaceholder: "+1 415 555 2671",
    inputHelper: "Include the + country calling code (e.g. +44 20 7946 0958).",
    seoTitle:
      "International Phone Number Format & Country Analyzer | OSINT Engine",
    seoDescription:
      "Parse and normalize phone numbers to E.164 format and identify country calling codes and numbering regions.",
    whatItDoes:
      "Strips formatting noise, validates digit length against ITU-T E.164 bounds, matches country calling codes, and displays normalized international formats.",
    howItWorks:
      "Runs locally using standard ITU-T E.164 prefix matching without transmitting phone numbers to external data brokers.",
    supportedInputs: [
      "International phone numbers starting with + or 00 (e.g. +14155552671)",
    ],
    limitations: [
      "Does not provide real-time location, active carrier porting status, or private subscriber identity.",
      "Numbers without a country code prefix cannot be reliably assigned to a country.",
    ],
    sampleInput: "+44 20 7946 0958",
    sampleOutput: {
      e164: "+442079460958",
      countryCode: "+44",
      countryName: "United Kingdom",
      possibleLength: true,
    },
    faqs: [
      {
        question: "Can this tool reveal who owns a phone number?",
        answer:
          "No. OSINT Engine only performs lawful numbering-plan and format analysis and never claims private subscriber identity or live tracking.",
      },
    ],
    relatedSlugs: [
      "search-query-builder",
      "email-validator",
      "research-utilities",
    ],
  },
  {
    id: "hash-generator",
    slug: "hash-generator",
    name: "File & Text Hasher + Signature Inspector",
    shortName: "File & Hash Tool",
    description:
      "Compute SHA-256, SHA-1, SHA-512, and legacy MD5 hashes locally in your browser without uploading files, plus detect file magic-byte signatures.",
    category: "File Analysis",
    inputSchema: genericStringSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "client",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Text Input or Local File",
    inputPlaceholder: "Paste text or drop a file below to hash locally...",
    inputHelper:
      "Files are hashed completely inside your browser memory and are never uploaded.",
    seoTitle:
      "SHA-256, SHA-1, MD5 Hash Generator & File Signature Tool | OSINT Engine",
    seoDescription:
      "Generate SHA-256, SHA-1, SHA-512, and MD5 hashes and inspect file magic-byte signatures locally in the browser without uploading files.",
    whatItDoes:
      "Calculates cryptographic digests for text or local files without altering the original file bytes, and identifies common file headers by magic bytes.",
    howItWorks:
      "Uses the browser Web Crypto API for SHA-256/SHA-1/SHA-512 and a deterministic TypeScript MD5 implementation for legacy IOC compatibility.",
    supportedInputs: [
      "Any local file (PDF, image, binary, archive)",
      "UTF-8 text strings",
    ],
    limitations: [
      "MD5 and SHA-1 are provided solely for legacy threat-intelligence hash matching; rely on SHA-256 for evidence integrity.",
    ],
    sampleInput: "osint-engine",
    sampleOutput: {
      sha256: "computed locally via Web Crypto",
      md5: "computed locally",
      signature: "UTF-8 text",
    },
    faqs: [
      {
        question: "Are my files uploaded to a server when hashing?",
        answer:
          "No. All file reading and hashing happens 100% client-side in your browser.",
      },
    ],
    relatedSlugs: [
      "research-utilities",
      "crypto-wallet-checker",
      "url-analyzer",
    ],
  },
  {
    id: "research-utilities",
    slug: "research-utilities",
    name: "OSINT Research Utilities Workbench",
    shortName: "Research Utilities",
    description:
      "All-in-one analyst workbench: Base64, URL encode/decode, IOC defang/refang, JWT decoder, JSON formatter, Regex tester, Timestamp converter, IPv4 CIDR calculator, and User-Agent parser.",
    category: "Research Utilities",
    inputSchema: genericStringSchema,
    requiresAuthentication: false,
    requiresApiKey: false,
    executionMode: "client",
    permissions: ["tools:read"],
    enabled: true,
    inputLabel: "Utility Input",
    inputPlaceholder:
      "Paste Base64, JWT, CIDR (192.168.1.0/24), timestamp, JSON, or User-Agent...",
    inputHelper:
      "Select a utility tab below to transform, decode, or calculate locally in your browser.",
    seoTitle:
      "OSINT Research Utilities: Base64, JWT, CIDR & Defang | OSINT Engine",
    seoDescription:
      "Decode JWTs safely, defang/refang IOCs, calculate IPv4 CIDR subnets, format JSON, test regex, convert timestamps, and parse User-Agents.",
    whatItDoes:
      "Consolidates nine daily cybersecurity and OSINT analyst data utilities into a fast, client-side workbench with zero server-side code execution.",
    howItWorks:
      "Every encoder, decoder, subnet calculator, and parser executes deterministically in the browser with no arbitrary code evaluation on the server.",
    supportedInputs: [
      "Base64 / URL encoded strings",
      "JSON Web Tokens (JWT)",
      "IPv4 CIDR blocks (e.g. 10.0.0.0/24)",
      "Unix timestamps & ISO dates",
      "Raw HTTP User-Agent strings",
    ],
    limitations: [
      "JWT decoding inspects header and payload claims only and does NOT validate cryptographic signatures.",
    ],
    sampleInput: "192.168.1.0/24",
    sampleOutput: {
      network: "192.168.1.0",
      broadcast: "192.168.1.255",
      usableHosts: 254,
    },
    faqs: [
      {
        question: "Does the JWT decoder verify token authenticity?",
        answer:
          "No. It decodes Base64URL header and payload JSON for inspection without verifying signatures or trusting claims.",
      },
    ],
    relatedSlugs: ["hash-generator", "url-analyzer", "ip-lookup"],
  },
];

export function getToolBySlug(slug: string): ToolDefinition | undefined {
  return OSINT_TOOLS.find((tool) => tool.slug === slug && tool.enabled);
}

export function getToolsByCategory(category: ToolCategory): ToolDefinition[] {
  return OSINT_TOOLS.filter(
    (tool) => tool.enabled && tool.category === category,
  );
}

export function getRelatedTools(slug: string): ToolDefinition[] {
  const tool = getToolBySlug(slug);
  if (!tool) return [];
  return tool.relatedSlugs
    .map((relatedSlug) => getToolBySlug(relatedSlug))
    .filter((item): item is ToolDefinition => Boolean(item));
}
