import { runDnsProvider } from "./dns.provider";

const DISPOSABLE_DOMAINS = new Set([
  "mailinator.com",
  "guerrillamail.com",
  "guerrillamailblock.com",
  "10minutemail.com",
  "temp-mail.org",
  "tempmail.com",
  "yopmail.com",
  "throwawaymail.com",
  "trashmail.com",
  "getnada.com",
  "sharklasers.com",
  "dispostable.com",
  "maildrop.cc",
  "mintemail.com",
  "fakeinbox.com",
  "mytemp.email",
  "mohmal.com",
  "burnermail.io",
  "emailondeck.com",
  "mailnesia.com",
]);

export interface EmailIntelResult {
  email: string;
  localPart: string;
  domain: string;
  disposableDomain: boolean;
  roleAccount: boolean;
  mxRecords: Array<{ exchange: string; priority: number }>;
  hasMx: boolean;
  spf: Awaited<ReturnType<typeof runDnsProvider>>["spf"];
  dmarc: Awaited<ReturnType<typeof runDnsProvider>>["dmarc"];
  disclaimer: string;
}

const ROLE_PREFIXES = new Set([
  "admin",
  "administrator",
  "abuse",
  "billing",
  "contact",
  "help",
  "hostmaster",
  "info",
  "noreply",
  "no-reply",
  "postmaster",
  "privacy",
  "sales",
  "security",
  "support",
  "webmaster",
]);

export async function runEmailProvider(
  rawEmail: string,
): Promise<EmailIntelResult> {
  const email = rawEmail.trim().toLowerCase();
  const atIndex = email.lastIndexOf("@");
  const localPart = email.slice(0, atIndex);
  const domain = email.slice(atIndex + 1);

  const dns = await runDnsProvider(domain);

  return {
    email,
    localPart,
    domain,
    disposableDomain: DISPOSABLE_DOMAINS.has(domain),
    roleAccount: ROLE_PREFIXES.has(localPart),
    mxRecords: dns.records.MX,
    hasMx: dns.records.MX.length > 0,
    spf: dns.spf,
    dmarc: dns.dmarc,
    disclaimer:
      "Passive domain and syntax inspection only. No SMTP mailbox probing or verification emails are sent.",
  };
}
