"use client";

import { Globe, Loader2, Search } from "lucide-react";
import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";

import { runClientScan } from "@/lib/reconnaissance/client/scanner";
import type { ReconScan } from "@/lib/reconnaissance/shared/types";

export default function ReconScanner() {
  const [target, setTarget] = useState("");
  const [loading, setLoading] = useState(false);
  const [scan, setScan] = useState<ReconScan | null>(null);
  const [error, setError] = useState("");

  async function startScan() {
    setError("");
    setScan(null);

    let normalizedTarget: string;

    try {
      normalizedTarget = target.trim();

      if (!/^https?:\/\//i.test(normalizedTarget)) {
        normalizedTarget = `https://${normalizedTarget}`;
      }

      const parsed = new URL(normalizedTarget);

      if (
        !["http:", "https:"].includes(parsed.protocol) ||
        !parsed.hostname.includes(".") ||
        parsed.username ||
        parsed.password
      ) {
        throw new Error("Please enter a valid public website URL.");
      }
    } catch {
      setError("Please enter a valid website domain.");
      return;
    }

    setLoading(true);

    try {
      const result = await runClientScan(normalizedTarget);
      setScan(result);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Reconnaissance failed.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Globe className="size-5" />
            Website Reconnaissance
          </CardTitle>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <Input
              placeholder="example.com"
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              disabled={loading}
            />

            <Button onClick={startScan} disabled={loading || !target.trim()}>
              {loading ? (
                <Loader2 className="mr-2 size-4 animate-spin" />
              ) : (
                <Search className="mr-2 size-4" />
              )}

              {loading ? "Scanning..." : "Start Scan"}
            </Button>
          </div>

          {error && <p className="text-sm text-destructive">{error}</p>}
        </CardContent>
      </Card>

      {scan && (
        <Card>
          <CardHeader>
            <div className="flex justify-between gap-3">
              <CardTitle>Scan Results</CardTitle>
              <Badge>{scan.status}</Badge>
            </div>

            <p className="text-sm text-muted-foreground">{scan.target}</p>
          </CardHeader>

          <CardContent className="space-y-4">
            {scan.results.map((result) => (
              <div key={result.id} className="rounded-lg border p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <h3 className="font-medium">{result.name}</h3>

                  <Badge
                    variant={
                      result.status === "success" ? "default" : "destructive"
                    }
                  >
                    {result.status}
                  </Badge>
                </div>

                {result.error && (
                  <p className="text-sm text-destructive">{result.error}</p>
                )}

                {result.data !== undefined && (
                  <pre className="max-h-72 overflow-auto rounded-md bg-muted p-3 text-xs">
                    {JSON.stringify(result.data, null, 2)}
                  </pre>
                )}

                <p className="text-xs text-muted-foreground">
                  Source: {result.source} · {result.duration}ms
                </p>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
