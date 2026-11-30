import type { ReconResult, ReconScan } from "../shared/types";
import { lookupDNS } from "./dns";
import { extractMetadata } from "./metadata";
import { analyzeRobots } from "./robots";
import { detectTechnologies } from "./technology";
import { fetchWebsiteHTML } from "./website";

function createResult<T>(
  category: string,
  name: string,
  target: string,
  started: number,
  data?: T,
  error?: string,
): ReconResult<T> {
  const completed = Date.now();

  return {
    id: crypto.randomUUID(),
    category,
    name,
    target,
    source: "client",
    status: error ? "failed" : "success",
    data,
    error,
    startedAt: new Date(started).toISOString(),
    completedAt: new Date(completed).toISOString(),
    duration: completed - started,
  };
}

export async function runClientScan(target: string): Promise<ReconScan> {
  const results: ReconResult[] = [];

  const url = new URL(target);

  const checks = [
    {
      name: "DNS Intelligence",
      category: "dns",
      run: () => lookupDNS(url.hostname),
    },
    {
      name: "Website Analysis",
      category: "website",
      run: () => fetchWebsiteHTML(url.href),
    },
    {
      name: "Robots.txt",
      category: "robots",
      run: () => analyzeRobots(url.origin),
    },
  ];

  const _executions = await Promise.allSettled(
    checks.map(async (check) => {
      const started = Date.now();

      try {
        const data = await check.run();

        results.push(
          createResult(check.category, check.name, target, started, data),
        );

        if (check.category === "website" && typeof data === "string") {
          results.push(
            createResult(
              "technology",
              "Technology Detection",
              target,
              started,
              detectTechnologies(data),
            ),
          );

          results.push(
            createResult(
              "metadata",
              "Website Metadata",
              target,
              started,
              extractMetadata(data, url.href),
            ),
          );
        }
      } catch (error) {
        results.push(
          createResult(
            check.category,
            check.name,
            target,
            started,
            undefined,
            error instanceof Error ? error.message : "Unknown error",
          ),
        );
      }
    }),
  );

  const failed = results.some((result) => result.status === "failed");

  return {
    target,
    results,
    status: failed
      ? results.some((result) => result.status === "success")
        ? "partial"
        : "failed"
      : "completed",
  };
}
