export async function fetchWebsiteHTML(target: string): Promise<string> {
  const url = new URL(target);

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new Error("Only HTTP and HTTPS URLs are supported");
  }

  const response = await fetch(url.href, {
    mode: "cors",
    signal: AbortSignal.timeout(15000),
  });

  if (!response.ok) {
    throw new Error(`Website returned HTTP ${response.status}`);
  }

  const contentType = response.headers.get("content-type") ?? "";

  if (!contentType.includes("text/html")) {
    throw new Error("Target did not return HTML");
  }

  return response.text();
}
