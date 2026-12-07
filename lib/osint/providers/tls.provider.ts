import tls from "node:tls";
import { AppError } from "@/lib/errors";
import { resolveAndValidateHost } from "@/lib/security/ssrf";

export interface TlsCertificateInfo {
  hostname: string;
  resolvedIps: string[];
  authorized: boolean;
  authorizationError: string | null;
  protocol: string | null;
  cipher: { name: string; version: string } | null;
  subject: Record<string, string>;
  issuer: Record<string, string>;
  validFrom: string | null;
  validTo: string | null;
  daysRemaining: number | null;
  serialNumber: string | null;
  fingerprint256: string | null;
  subjectAltNames: string[];
  issuerChain: Array<{ subject: string; issuer: string }>;
}

function formatDn(dn: tls.Certificate | undefined): string {
  if (!dn) return "Unknown";
  return Object.entries(dn)
    .filter(([, v]) => v !== undefined)
    .map(([k, v]) => `${k}=${Array.isArray(v) ? v.join(",") : String(v)}`)
    .join(", ");
}

export async function runTlsProvider(
  hostname: string,
): Promise<TlsCertificateInfo> {
  const cleanHost = hostname.trim().toLowerCase().replace(/\.$/, "");
  const resolvedIps = await resolveAndValidateHost(cleanHost);
  const targetIp = resolvedIps[0];

  return new Promise<TlsCertificateInfo>((resolve, reject) => {
    let settled = false;

    const socket = tls.connect(
      {
        host: targetIp,
        port: 443,
        servername: cleanHost,
        rejectUnauthorized: false,
      },
      () => {
        if (settled) return;
        settled = true;

        try {
          const cert = socket.getPeerCertificate(true);
          const protocol = socket.getProtocol() ?? null;
          const cipherInfo = socket.getCipher();

          if (!cert || Object.keys(cert).length === 0) {
            socket.destroy();
            reject(
              new AppError(
                "PROVIDER_ERROR",
                "Target did not present a TLS certificate.",
              ),
            );
            return;
          }

          const validToDate = cert.valid_to ? new Date(cert.valid_to) : null;
          const daysRemaining =
            validToDate && !Number.isNaN(validToDate.getTime())
              ? Math.floor(
                  (validToDate.getTime() - Date.now()) / (1000 * 60 * 60 * 24),
                )
              : null;

          const sanRaw = cert.subjectaltname ?? "";
          const subjectAltNames = sanRaw
            .split(",")
            .map((entry) => entry.trim())
            .filter(Boolean);

          const issuerChain: Array<{ subject: string; issuer: string }> = [];
          let current: tls.DetailedPeerCertificate | undefined = cert;
          const seenFingerprints = new Set<string>();
          while (current && issuerChain.length < 6) {
            if (
              current.fingerprint256 &&
              seenFingerprints.has(current.fingerprint256)
            ) {
              break;
            }
            if (current.fingerprint256) {
              seenFingerprints.add(current.fingerprint256);
            }
            issuerChain.push({
              subject: formatDn(current.subject),
              issuer: formatDn(current.issuer),
            });
            current = current.issuerCertificate;
          }

          const result: TlsCertificateInfo = {
            hostname: cleanHost,
            resolvedIps,
            authorized: socket.authorized,
            authorizationError: socket.authorizationError
              ? String(socket.authorizationError)
              : null,
            protocol,
            cipher: cipherInfo
              ? { name: cipherInfo.name, version: cipherInfo.version }
              : null,
            subject: (cert.subject ?? {}) as unknown as Record<string, string>,
            issuer: (cert.issuer ?? {}) as unknown as Record<string, string>,
            validFrom: cert.valid_from ?? null,
            validTo: cert.valid_to ?? null,
            daysRemaining,
            serialNumber: cert.serialNumber ?? null,
            fingerprint256: cert.fingerprint256 ?? null,
            subjectAltNames,
            issuerChain,
          };

          socket.end();
          resolve(result);
        } catch (err) {
          socket.destroy();
          reject(
            new AppError(
              "PROVIDER_ERROR",
              err instanceof Error ? err.message : "TLS inspection error.",
            ),
          );
        }
      },
    );

    socket.setTimeout(6000, () => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(new AppError("PROVIDER_ERROR", "TLS connection timed out."));
    });

    socket.on("error", (err) => {
      if (settled) return;
      settled = true;
      socket.destroy();
      reject(
        new AppError("PROVIDER_ERROR", `TLS connection failed: ${err.message}`),
      );
    });
  });
}
