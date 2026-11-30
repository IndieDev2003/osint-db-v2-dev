export type RobotsResult = {
  available: boolean;
  content: string | null;
  sitemaps: string[];
  disallowedPaths: string[];
  allowedPaths: string[];
};

export async function analyzeRobots(target: string): Promise<RobotsResult> {
  const url = new URL("/robots.txt", target);

  const response = await fetch(url, {
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(`Robots.txt returned HTTP ${response.status}`);
  }

  const content = await response.text();

  const lines = content.split(/\r?\n/);

  const sitemaps: string[] = [];
  const disallowedPaths: string[] = [];
  const allowedPaths: string[] = [];

  for (const line of lines) {
    const [key, ...valueParts] = line.split(":");
    const value = valueParts.join(":").trim();

    switch (key?.trim().toLowerCase()) {
      case "sitemap":
        if (value) sitemaps.push(value);
        break;

      case "disallow":
        if (value) disallowedPaths.push(value);
        break;

      case "allow":
        if (value) allowedPaths.push(value);
        break;
    }
  }

  return {
    available: true,
    content,
    sitemaps,
    disallowedPaths,
    allowedPaths,
  };
}
