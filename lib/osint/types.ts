import type { z } from "zod";

export type ToolCategory =
  | "Domain Intelligence"
  | "DNS Intelligence"
  | "IP Intelligence"
  | "SSL/TLS"
  | "Website Intelligence"
  | "Email Intelligence"
  | "URL Intelligence"
  | "Username Intelligence"
  | "Search Intelligence"
  | "Cryptocurrency"
  | "Phone Intelligence"
  | "File Analysis"
  | "Research Utilities";

export interface OSINTTool {
  id: string;
  name: string;
  description: string;
  category: ToolCategory;
  inputSchema: z.ZodTypeAny;
  requiresAuthentication: boolean;
  requiresApiKey: boolean;
  executionMode: "client" | "server" | "provider";
  permissions: string[];
  enabled: boolean;
}

export interface ToolFaq {
  question: string;
  answer: string;
}

export interface ToolDefinition extends OSINTTool {
  slug: string;
  shortName: string;
  inputLabel: string;
  inputPlaceholder: string;
  inputHelper: string;
  seoTitle: string;
  seoDescription: string;
  whatItDoes: string;
  howItWorks: string;
  supportedInputs: string[];
  limitations: string[];
  sampleInput: string;
  sampleOutput: Record<string, unknown>;
  faqs: ToolFaq[];
  relatedSlugs: string[];
}

export interface ToolSourceAttribution {
  name: string;
  type: "dns" | "rdap" | "tls" | "http" | "ct" | "api" | "local";
  url?: string;
}

export interface ToolExecutionResult<T = Record<string, unknown>> {
  toolId: string;
  toolName: string;
  category: ToolCategory;
  input: string;
  status: "success" | "partial" | "error";
  summary: string;
  data: T;
  sources: ToolSourceAttribution[];
  warnings: string[];
  collectedAt: string;
  durationMs: number;
  disclaimer?: string;
}
