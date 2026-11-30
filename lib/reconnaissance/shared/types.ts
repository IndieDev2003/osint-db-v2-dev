export type ReconSource = "client" | "server" | "external-api";

export type ReconStatus = "success" | "partial" | "failed" | "skipped";

export type ReconResult<T = unknown> = {
  id: string;
  category: string;
  name: string;
  source: ReconSource;
  status: ReconStatus;
  target: string;
  data?: T;
  error?: string;
  startedAt: string;
  completedAt: string;
  duration: number;
};

export type ReconScan = {
  target: string;
  scanId?: string;
  results: ReconResult[];
  status: "running" | "completed" | "partial" | "failed";
};

export type Technology = {
  name: string;
  category: string;
  confidence: "low" | "medium" | "high";
  evidence: string[];
};

export type WebsiteMetadata = {
  title: string | null;
  description: string | null;
  canonical: string | null;
  language: string | null;
  generator: string | null;
  favicon: string | null;
  openGraph: Record<string, string>;
};
