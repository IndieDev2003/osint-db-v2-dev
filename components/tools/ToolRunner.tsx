"use client";

import {
  AlertTriangle,
  Check,
  Copy,
  Download,
  FileUp,
  Loader2,
  Play,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  analyzeCryptoAddress,
  analyzePhoneNumber,
  buildSearchDorks,
  computeMd5,
  identifyFileSignature,
} from "@/lib/osint/client-tools";
import { getToolBySlug } from "@/lib/osint/registry";
import type { ToolExecutionResult } from "@/lib/osint/types";
import ResearchUtilitiesWorkbench from "./ResearchUtilitiesWorkbench";
import SaveToInvestigationDialog from "./SaveToInvestigationDialog";
import ToolResultRenderer from "./ToolResultRenderer";

interface Props {
  slug: string;
  initialTarget?: string;
  allowSaveToInvestigation?: boolean;
  cases?: Array<{ _id: string; title: string }>;
}

async function digestHex(
  algo: "SHA-256" | "SHA-1" | "SHA-512",
  bytes: Uint8Array,
): Promise<string> {
  const buffer = new ArrayBuffer(bytes.byteLength);
  new Uint8Array(buffer).set(bytes);
  const hashBuffer = await window.crypto.subtle.digest(algo, buffer);
  return Array.from(new Uint8Array(hashBuffer))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

export default function ToolRunner({
  slug,
  initialTarget = "",
  allowSaveToInvestigation = false,
  cases = [],
}: Props) {
  const tool = getToolBySlug(slug);
  const [target, setTarget] = useState(initialTarget);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [result, setResult] = useState<ToolExecutionResult | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);
  const [copied, setCopied] = useState(false);

  if (!tool) return null;

  function recordRecentTool(toolSlug: string) {
    try {
      const raw = localStorage.getItem("osint_recent_tools");
      const list = raw ? (JSON.parse(raw) as string[]) : [];
      const next = [toolSlug, ...list.filter((s) => s !== toolSlug)].slice(
        0,
        8,
      );
      localStorage.setItem("osint_recent_tools", JSON.stringify(next));
    } catch {
      // Ignore storage errors
    }
  }

  async function executeClientTool(inputVal: string) {
    const started = Date.now();
    recordRecentTool(tool!.slug);

    if (tool!.slug === "search-query-builder") {
      const queries = buildSearchDorks(inputVal);
      setResult({
        toolId: tool!.id,
        toolName: tool!.name,
        category: tool!.category,
        input: inputVal,
        status: "success",
        summary: `Generated ${queries.length} categorized OSINT search operator queries for "${inputVal}".`,
        data: { target: inputVal, queries },
        sources: [{ name: "Local Search Operator Builder", type: "local" }],
        warnings: [],
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - started,
      });
      return;
    }

    if (tool!.slug === "crypto-wallet-checker") {
      const analysis = analyzeCryptoAddress(inputVal);
      setResult({
        toolId: tool!.id,
        toolName: tool!.name,
        category: tool!.category,
        input: analysis.address,
        status: analysis.valid ? "success" : "partial",
        summary: analysis.valid
          ? `Matched ${analysis.candidates.length} probable blockchain network format(s).`
          : "Address did not match supported wallet formats.",
        data: analysis as unknown as Record<string, unknown>,
        sources: [{ name: "Local Address Format Validator", type: "local" }],
        warnings: analysis.valid ? [] : ["Unrecognized wallet format."],
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - started,
        disclaimer: analysis.disclaimer,
      });
      return;
    }

    if (tool!.slug === "phone-analyzer") {
      const analysis = analyzePhoneNumber(inputVal);
      setResult({
        toolId: tool!.id,
        toolName: tool!.name,
        category: tool!.category,
        input: analysis.originalInput,
        status: analysis.possibleLength ? "success" : "partial",
        summary: analysis.countryName
          ? `E.164 ${analysis.e164} · ${analysis.countryName} (${analysis.countryCode})`
          : `Parsed ${analysis.digitCount} digits.`,
        data: analysis as unknown as Record<string, unknown>,
        sources: [{ name: "Local ITU-T E.164 Prefix Table", type: "local" }],
        warnings: analysis.warnings,
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - started,
        disclaimer: analysis.disclaimer,
      });
      return;
    }

    if (tool!.slug === "hash-generator") {
      const bytes = new TextEncoder().encode(inputVal);
      const [sha256, sha1, sha512] = await Promise.all([
        digestHex("SHA-256", bytes),
        digestHex("SHA-1", bytes),
        digestHex("SHA-512", bytes),
      ]);
      const md5 = computeMd5(bytes);

      setResult({
        toolId: tool!.id,
        toolName: tool!.name,
        category: tool!.category,
        input: inputVal.slice(0, 120),
        status: "success",
        summary: `Computed SHA-256, SHA-1, SHA-512, and MD5 digests locally (${bytes.byteLength} bytes).`,
        data: {
          sourceType: "UTF-8 Text",
          byteLength: bytes.byteLength,
          signature: "UTF-8 Text",
          sha256,
          sha1,
          sha512,
          md5,
        },
        sources: [
          { name: "Browser Web Crypto API + Local MD5", type: "local" },
        ],
        warnings: [],
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - started,
      });
    }
  }

  async function handleLocalFileHash(file: File) {
    if (!tool) return;
    setError("");
    setLoading(true);
    const started = Date.now();
    try {
      const bytes = new Uint8Array(await file.arrayBuffer());
      const [sha256, sha1, sha512] = await Promise.all([
        digestHex("SHA-256", bytes),
        digestHex("SHA-1", bytes),
        digestHex("SHA-512", bytes),
      ]);
      const md5 = computeMd5(bytes);
      const signature = identifyFileSignature(bytes);

      recordRecentTool(tool.slug);
      setResult({
        toolId: tool.id,
        toolName: tool.name,
        category: tool.category,
        input: file.name,
        status: "success",
        summary: `Hashed local file "${file.name}" (${bytes.byteLength} bytes) · ${signature}`,
        data: {
          sourceType: "Local File (Not Uploaded)",
          fileName: file.name,
          mimeType: file.type || "unknown",
          byteLength: bytes.byteLength,
          signature,
          sha256,
          sha1,
          sha512,
          md5,
        },
        sources: [{ name: "Browser Local File Inspector", type: "local" }],
        warnings: [],
        collectedAt: new Date().toISOString(),
        durationMs: Date.now() - started,
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to hash file.");
    } finally {
      setLoading(false);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!tool) return;
    setError("");

    const trimmed = target.trim();
    if (!trimmed) {
      setError(`Please enter a valid ${tool.inputLabel.toLowerCase()}.`);
      return;
    }

    setLoading(true);
    try {
      if (tool.executionMode === "client") {
        await executeClientTool(trimmed);
        return;
      }

      recordRecentTool(tool.slug);
      const response = await fetch("/api/tools/run", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          toolSlug: tool.slug,
          target: trimmed,
        }),
      });

      const json = (await response.json()) as {
        success: boolean;
        result?: ToolExecutionResult;
        error?: { code: string; message: string };
      };

      if (!response.ok || !json.success || !json.result) {
        setError(json.error?.message || "Lookup failed.");
        return;
      }

      setResult(json.result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to execute tool.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyJson() {
    if (!result) return;
    await navigator.clipboard.writeText(JSON.stringify(result, null, 2));
    setCopied(true);
    toast.success("Result JSON copied");
    setTimeout(() => setCopied(false), 1800);
  }

  function handleExportJson() {
    if (!result) return;
    const blob = new Blob([JSON.stringify(result, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${tool?.slug ?? "osint-result"}.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (tool.slug === "research-utilities") {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{tool.name}</CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
        <CardContent>
          <ResearchUtilitiesWorkbench initialInput={initialTarget} />
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="secondary">{tool.category}</Badge>
            <Badge variant="outline" className="capitalize">
              {tool.executionMode} execution
            </Badge>
          </div>
          <CardTitle className="text-xl">{tool.name}</CardTitle>
          <CardDescription>{tool.description}</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <form
            onSubmit={handleSubmit}
            className="flex flex-col gap-3 sm:flex-row"
          >
            <Input
              aria-label={tool.inputLabel}
              placeholder={tool.inputPlaceholder}
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={loading}
              className="flex-1"
            />
            <div className="flex gap-2">
              <Button type="submit" disabled={loading || !target.trim()}>
                {loading ? (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                ) : (
                  <Play className="mr-1.5 size-4" />
                )}
                {loading ? "Running..." : "Run Lookup"}
              </Button>
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                onClick={() => setTarget(tool.sampleInput)}
              >
                Sample
              </Button>
            </div>
          </form>

          <p className="text-xs text-muted-foreground">{tool.inputHelper}</p>

          {tool.slug === "hash-generator" && (
            <div className="flex flex-wrap items-center gap-3 rounded-lg border border-dashed p-3">
              <FileUp className="size-4 text-muted-foreground" />
              <span className="text-xs text-muted-foreground">
                Or select a local file to compute hashes without uploading:
              </span>
              <input
                type="file"
                aria-label="Select local file to hash"
                onChange={(e) => {
                  const f = e.target.files?.[0];
                  if (f) void handleLocalFileHash(f);
                }}
                className="text-xs"
              />
            </div>
          )}

          {error && (
            <div className="flex items-center gap-2 rounded-md border border-destructive/40 bg-destructive/10 p-3 text-sm text-destructive">
              <AlertTriangle className="size-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}
        </CardContent>
      </Card>

      {result && (
        <Card>
          <CardHeader>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-lg">Lookup Results</CardTitle>
                  <Badge
                    variant={
                      result.status === "success" ? "default" : "secondary"
                    }
                  >
                    {result.status}
                  </Badge>
                  <span className="text-xs text-muted-foreground">
                    {result.durationMs}ms
                  </span>
                </div>
                <CardDescription className="mt-1">
                  {result.summary}
                </CardDescription>
              </div>

              <div className="flex flex-wrap gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => setShowRawJson((v) => !v)}
                >
                  {showRawJson ? "Structured View" : "Raw JSON"}
                </Button>
                <Button size="sm" variant="outline" onClick={handleCopyJson}>
                  {copied ? (
                    <Check className="mr-1.5 size-3.5" />
                  ) : (
                    <Copy className="mr-1.5 size-3.5" />
                  )}
                  Copy
                </Button>
                <Button size="sm" variant="outline" onClick={handleExportJson}>
                  <Download className="mr-1.5 size-3.5" />
                  Export
                </Button>
                {allowSaveToInvestigation && (
                  <SaveToInvestigationDialog
                    result={result}
                    toolSlug={tool.slug}
                    cases={cases}
                  />
                )}
              </div>
            </div>
          </CardHeader>

          <CardContent className="space-y-4">
            {result.warnings.length > 0 && (
              <div className="rounded-md border border-amber-500/30 bg-amber-500/10 p-3 text-xs text-amber-800 dark:text-amber-300">
                <ul className="list-disc space-y-1 pl-4">
                  {result.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {showRawJson ? (
              <pre className="max-h-96 overflow-auto rounded-lg border bg-muted p-4 font-mono text-xs">
                {JSON.stringify(result.data, null, 2)}
              </pre>
            ) : (
              <ToolResultRenderer result={result} slug={tool.slug} />
            )}

            {result.disclaimer && (
              <p className="text-xs text-muted-foreground">
                Note: {result.disclaimer}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-xs text-muted-foreground">
              <div className="flex flex-wrap items-center gap-2">
                <span>Sources:</span>
                {result.sources.map((src) => (
                  <Badge
                    key={src.name}
                    variant="outline"
                    className="text-[11px]"
                  >
                    {src.name}
                  </Badge>
                ))}
              </div>
              <span>
                Collected: {new Date(result.collectedAt).toLocaleString()}
              </span>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
