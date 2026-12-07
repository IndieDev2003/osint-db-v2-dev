export interface RdapDomainData {
  domain: string;
  handle: string | null;
  registrar: string | null;
  status: string[];
  nameservers: string[];
  dnssecSigned: boolean | null;
  events: {
    registeredAt: string | null;
    expiresAt: string | null;
    lastChangedAt: string | null;
  };
  rdapUrl: string;
  available: boolean;
  note?: string;
}

export interface RdapIpData {
  ip: string;
  handle: string | null;
  name: string | null;
  type: string | null;
  country: string | null;
  startAddress: string | null;
  endAddress: string | null;
  cidr: string[];
  parentHandle: string | null;
  organizations: string[];
  rdapUrl: string;
  available: boolean;
  note?: string;
}

interface RdapEntity {
  roles?: string[];
  vcardArray?: [
    string,
    Array<[string, Record<string, unknown>, string, string]>,
  ];
  handle?: string;
}

function extractEntityName(entity: RdapEntity): string | null {
  const vcard = entity.vcardArray?.[1];
  if (Array.isArray(vcard)) {
    const fn = vcard.find((item) => item[0] === "fn");
    if (fn && typeof fn[3] === "string" && fn[3].trim()) {
      return fn[3].trim();
    }
    const org = vcard.find((item) => item[0] === "org");
    if (org && typeof org[3] === "string" && org[3].trim()) {
      return org[3].trim();
    }
  }
  return entity.handle ?? null;
}

export async function runRdapDomainProvider(
  domain: string,
): Promise<RdapDomainData> {
  const cleanDomain = domain.trim().toLowerCase().replace(/\.$/, "");
  const rdapUrl = `https://rdap.org/domain/${encodeURIComponent(cleanDomain)}`;

  try {
    const res = await fetch(rdapUrl, {
      headers: { Accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      return {
        domain: cleanDomain,
        handle: null,
        registrar: null,
        status: [],
        nameservers: [],
        dnssecSigned: null,
        events: { registeredAt: null, expiresAt: null, lastChangedAt: null },
        rdapUrl,
        available: false,
        note: `RDAP endpoint returned HTTP ${res.status}. Some TLDs do not publish public RDAP records.`,
      };
    }

    const json = (await res.json()) as {
      handle?: string;
      status?: string[];
      nameservers?: Array<{ ldhName?: string }>;
      secureDNS?: { delegationSigned?: boolean };
      events?: Array<{ eventAction?: string; eventDate?: string }>;
      entities?: RdapEntity[];
    };

    const registrarEntity = json.entities?.find((e) =>
      e.roles?.includes("registrar"),
    );

    const findEvent = (action: string) =>
      json.events?.find((ev) => ev.eventAction === action)?.eventDate ?? null;

    return {
      domain: cleanDomain,
      handle: json.handle ?? null,
      registrar: registrarEntity ? extractEntityName(registrarEntity) : null,
      status: Array.isArray(json.status) ? json.status : [],
      nameservers:
        json.nameservers
          ?.map((ns) => ns.ldhName)
          .filter((n): n is string => Boolean(n)) ?? [],
      dnssecSigned:
        typeof json.secureDNS?.delegationSigned === "boolean"
          ? json.secureDNS.delegationSigned
          : null,
      events: {
        registeredAt: findEvent("registration"),
        expiresAt: findEvent("expiration"),
        lastChangedAt: findEvent("last changed"),
      },
      rdapUrl,
      available: true,
    };
  } catch (error) {
    return {
      domain: cleanDomain,
      handle: null,
      registrar: null,
      status: [],
      nameservers: [],
      dnssecSigned: null,
      events: { registeredAt: null, expiresAt: null, lastChangedAt: null },
      rdapUrl,
      available: false,
      note:
        error instanceof Error
          ? `RDAP lookup failed: ${error.message}`
          : "RDAP lookup unavailable.",
    };
  }
}

export async function runRdapIpProvider(ip: string): Promise<RdapIpData> {
  const cleanIp = ip.trim();
  const rdapUrl = `https://rdap.org/ip/${encodeURIComponent(cleanIp)}`;

  try {
    const res = await fetch(rdapUrl, {
      headers: { Accept: "application/rdap+json, application/json" },
      signal: AbortSignal.timeout(7000),
    });

    if (!res.ok) {
      return {
        ip: cleanIp,
        handle: null,
        name: null,
        type: null,
        country: null,
        startAddress: null,
        endAddress: null,
        cidr: [],
        parentHandle: null,
        organizations: [],
        rdapUrl,
        available: false,
        note: `RDAP IP endpoint returned HTTP ${res.status}.`,
      };
    }

    const json = (await res.json()) as {
      handle?: string;
      name?: string;
      type?: string;
      country?: string;
      startAddress?: string;
      endAddress?: string;
      parentHandle?: string;
      cidr0_cidrs?: Array<{
        v4prefix?: string;
        v6prefix?: string;
        length?: number;
      }>;
      entities?: RdapEntity[];
    };

    const cidr =
      json.cidr0_cidrs
        ?.map((c) => {
          const prefix = c.v4prefix ?? c.v6prefix;
          return prefix && typeof c.length === "number"
            ? `${prefix}/${c.length}`
            : null;
        })
        .filter((v): v is string => Boolean(v)) ?? [];

    const organizations =
      json.entities
        ?.map((entity) => extractEntityName(entity))
        .filter((n): n is string => Boolean(n)) ?? [];

    return {
      ip: cleanIp,
      handle: json.handle ?? null,
      name: json.name ?? null,
      type: json.type ?? null,
      country: json.country ?? null,
      startAddress: json.startAddress ?? null,
      endAddress: json.endAddress ?? null,
      cidr,
      parentHandle: json.parentHandle ?? null,
      organizations: [...new Set(organizations)],
      rdapUrl,
      available: true,
    };
  } catch (error) {
    return {
      ip: cleanIp,
      handle: null,
      name: null,
      type: null,
      country: null,
      startAddress: null,
      endAddress: null,
      cidr: [],
      parentHandle: null,
      organizations: [],
      rdapUrl,
      available: false,
      note:
        error instanceof Error
          ? `RDAP IP lookup failed: ${error.message}`
          : "RDAP IP lookup unavailable.",
    };
  }
}
