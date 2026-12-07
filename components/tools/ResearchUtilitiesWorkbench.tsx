"use client";

import { useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import {
  calculateIpv4Subnet,
  decodeJwtUnsafe,
  defangText,
  parseUserAgent,
  refangText,
} from "@/lib/osint/client-tools";

export default function ResearchUtilitiesWorkbench({
  initialInput = "",
}: {
  initialInput?: string;
}) {
  const [b64Input, setB64Input] = useState(initialInput);
  const [b64Output, setB64Output] = useState("");
  const [urlInput, setUrlInput] = useState(initialInput);
  const [urlOutput, setUrlOutput] = useState("");
  const [defangInput, setDefangInput] = useState(
    initialInput || "https://malicious.example.com/login?user=admin@test.com",
  );
  const [jwtInput, setJwtInput] = useState("");
  const [jsonInput, setJsonInput] = useState(
    '{"tool":"osint-engine","ok":true}',
  );
  const [regexPattern, setRegexPattern] = useState(
    "\\b(?:\\d{1,3}\\.){3}\\d{1,3}\\b",
  );
  const [regexFlags, setRegexFlags] = useState("g");
  const [regexSample, setRegexSample] = useState(
    "Observed traffic from 203.0.113.45 and 198.51.100.12",
  );
  const [tsInput, setTsInput] = useState(() =>
    String(Math.floor(Date.now() / 1000)),
  );
  const [cidrInput, setCidrInput] = useState("192.168.10.0/24");
  const [uaInput, setUaInput] = useState(
    "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/131.0.0.0 Safari/537.36",
  );

  const jwtDecoded = useMemo(
    () => (jwtInput.trim() ? decodeJwtUnsafe(jwtInput) : null),
    [jwtInput],
  );

  const jsonFormatted = useMemo(() => {
    try {
      return { ok: true, out: JSON.stringify(JSON.parse(jsonInput), null, 2) };
    } catch (err) {
      return {
        ok: false,
        out: err instanceof Error ? err.message : "Invalid JSON",
      };
    }
  }, [jsonInput]);

  const regexMatches = useMemo(() => {
    try {
      const re = new RegExp(regexPattern, regexFlags);
      const matches = [...regexSample.matchAll(re)].map((m) => m[0]);
      return { ok: true, matches };
    } catch (err) {
      return {
        ok: false,
        matches: [] as string[],
        error: err instanceof Error ? err.message : "Invalid regex",
      };
    }
  }, [regexPattern, regexFlags, regexSample]);

  const timestampInfo = useMemo(() => {
    const trimmed = tsInput.trim();
    if (!trimmed) return null;
    if (/^\d+$/.test(trimmed)) {
      const num = Number(trimmed);
      const ms = trimmed.length <= 10 ? num * 1000 : num;
      const d = new Date(ms);
      if (Number.isNaN(d.getTime())) return null;
      return {
        utc: d.toUTCString(),
        iso: d.toISOString(),
        unixSeconds: Math.floor(d.getTime() / 1000),
      };
    }
    const d = new Date(trimmed);
    if (Number.isNaN(d.getTime())) return null;
    return {
      utc: d.toUTCString(),
      iso: d.toISOString(),
      unixSeconds: Math.floor(d.getTime() / 1000),
    };
  }, [tsInput]);

  const subnetInfo = useMemo(() => {
    try {
      return { ok: true as const, info: calculateIpv4Subnet(cidrInput) };
    } catch (err) {
      return {
        ok: false as const,
        error: err instanceof Error ? err.message : "Invalid CIDR",
      };
    }
  }, [cidrInput]);

  const parsedUa = useMemo(() => parseUserAgent(uaInput), [uaInput]);

  function encodeBase64Utf8(str: string) {
    const bytes = new TextEncoder().encode(str);
    let binary = "";
    for (const b of bytes) binary += String.fromCharCode(b);
    return btoa(binary);
  }

  function decodeBase64Utf8(b64: string) {
    const binary = atob(b64.trim());
    const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
    return new TextDecoder().decode(bytes);
  }

  return (
    <Tabs defaultValue="base64" className="space-y-4">
      <TabsList className="flex h-auto flex-wrap justify-start gap-1">
        <TabsTrigger value="base64">Base64</TabsTrigger>
        <TabsTrigger value="url">URL Encode</TabsTrigger>
        <TabsTrigger value="defang">Defang / Refang</TabsTrigger>
        <TabsTrigger value="jwt">JWT Decoder</TabsTrigger>
        <TabsTrigger value="json">JSON</TabsTrigger>
        <TabsTrigger value="regex">Regex</TabsTrigger>
        <TabsTrigger value="timestamp">Timestamp</TabsTrigger>
        <TabsTrigger value="cidr">CIDR Subnet</TabsTrigger>
        <TabsTrigger value="ua">User-Agent</TabsTrigger>
      </TabsList>

      <TabsContent value="base64" className="space-y-3">
        <Label htmlFor="util-b64">Input Text / Base64</Label>
        <Textarea
          id="util-b64"
          rows={4}
          value={b64Input}
          onChange={(e) => setB64Input(e.target.value)}
          placeholder="Enter plain text or Base64 string..."
        />
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => {
              try {
                setB64Output(encodeBase64Utf8(b64Input));
              } catch {
                setB64Output("Unable to encode input.");
              }
            }}
          >
            Encode Base64
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              try {
                setB64Output(decodeBase64Utf8(b64Input));
              } catch {
                setB64Output("Invalid Base64 string.");
              }
            }}
          >
            Decode Base64
          </Button>
        </div>
        {b64Output && (
          <pre className="overflow-auto rounded-md border bg-muted p-3 font-mono text-xs">
            {b64Output}
          </pre>
        )}
      </TabsContent>

      <TabsContent value="url" className="space-y-3">
        <Label htmlFor="util-url">URL String</Label>
        <Textarea
          id="util-url"
          rows={3}
          value={urlInput}
          onChange={(e) => setUrlInput(e.target.value)}
        />
        <div className="flex gap-2">
          <Button
            type="button"
            size="sm"
            onClick={() => setUrlOutput(encodeURIComponent(urlInput))}
          >
            Encode Component
          </Button>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => {
              try {
                setUrlOutput(decodeURIComponent(urlInput));
              } catch {
                setUrlOutput("Invalid percent-encoded input.");
              }
            }}
          >
            Decode Component
          </Button>
        </div>
        {urlOutput && (
          <pre className="overflow-auto rounded-md border bg-muted p-3 font-mono text-xs">
            {urlOutput}
          </pre>
        )}
      </TabsContent>

      <TabsContent value="defang" className="space-y-3">
        <Label htmlFor="util-defang">Indicator / URL / Email</Label>
        <Textarea
          id="util-defang"
          rows={3}
          value={defangInput}
          onChange={(e) => setDefangInput(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <div className="rounded-md border p-3">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Defanged (Report-safe)
            </p>
            <p className="break-all font-mono text-xs">
              {defangText(defangInput)}
            </p>
          </div>
          <div className="rounded-md border p-3">
            <p className="mb-1 text-xs font-medium text-muted-foreground">
              Refanged (Normalized)
            </p>
            <p className="break-all font-mono text-xs">
              {refangText(defangInput)}
            </p>
          </div>
        </div>
      </TabsContent>

      <TabsContent value="jwt" className="space-y-3">
        <Label htmlFor="util-jwt">JWT Token</Label>
        <Textarea
          id="util-jwt"
          rows={3}
          placeholder="eyJhbGciOi..."
          value={jwtInput}
          onChange={(e) => setJwtInput(e.target.value)}
        />
        {jwtDecoded && (
          <div className="space-y-3">
            <Badge variant="destructive">{jwtDecoded.warning}</Badge>
            {jwtDecoded.validStructure && (
              <div className="grid gap-3 sm:grid-cols-2">
                <pre className="overflow-auto rounded-md border bg-muted p-3 font-mono text-xs">
                  {JSON.stringify(jwtDecoded.header, null, 2)}
                </pre>
                <pre className="overflow-auto rounded-md border bg-muted p-3 font-mono text-xs">
                  {JSON.stringify(jwtDecoded.payload, null, 2)}
                </pre>
              </div>
            )}
          </div>
        )}
      </TabsContent>

      <TabsContent value="json" className="space-y-3">
        <Label htmlFor="util-json">JSON Input</Label>
        <Textarea
          id="util-json"
          rows={5}
          value={jsonInput}
          onChange={(e) => setJsonInput(e.target.value)}
          className="font-mono text-xs"
        />
        <pre
          className={`overflow-auto rounded-md border p-3 font-mono text-xs ${
            jsonFormatted.ok ? "bg-muted" : "bg-destructive/10 text-destructive"
          }`}
        >
          {jsonFormatted.out}
        </pre>
      </TabsContent>

      <TabsContent value="regex" className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[1fr_100px]">
          <div className="space-y-1">
            <Label htmlFor="util-rx">Pattern</Label>
            <Input
              id="util-rx"
              value={regexPattern}
              onChange={(e) => setRegexPattern(e.target.value)}
              className="font-mono text-xs"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="util-rxf">Flags</Label>
            <Input
              id="util-rxf"
              value={regexFlags}
              onChange={(e) => setRegexFlags(e.target.value)}
              className="font-mono text-xs"
            />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="util-rxs">Test Text</Label>
          <Textarea
            id="util-rxs"
            rows={3}
            value={regexSample}
            onChange={(e) => setRegexSample(e.target.value)}
          />
        </div>
        {regexMatches.ok ? (
          <div className="flex flex-wrap gap-2">
            {regexMatches.matches.map((m, idx) => (
              <Badge key={`${m}-${idx}`} variant="secondary">
                {m}
              </Badge>
            ))}
            {regexMatches.matches.length === 0 && (
              <span className="text-xs text-muted-foreground">No matches.</span>
            )}
          </div>
        ) : (
          <p className="text-xs text-destructive">{regexMatches.error}</p>
        )}
      </TabsContent>

      <TabsContent value="timestamp" className="space-y-3">
        <Label htmlFor="util-ts">Unix Seconds / Milliseconds / ISO Date</Label>
        <Input
          id="util-ts"
          value={tsInput}
          onChange={(e) => setTsInput(e.target.value)}
        />
        {timestampInfo ? (
          <div className="grid gap-3 rounded-md border bg-muted/40 p-3 text-xs sm:grid-cols-3">
            <div>
              <p className="text-muted-foreground">ISO-8601</p>
              <p className="font-mono">{timestampInfo.iso}</p>
            </div>
            <div>
              <p className="text-muted-foreground">UTC String</p>
              <p className="font-mono">{timestampInfo.utc}</p>
            </div>
            <div>
              <p className="text-muted-foreground">Unix (Seconds)</p>
              <p className="font-mono">{timestampInfo.unixSeconds}</p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-destructive">Invalid timestamp.</p>
        )}
      </TabsContent>

      <TabsContent value="cidr" className="space-y-3">
        <Label htmlFor="util-cidr">IPv4 CIDR Block</Label>
        <Input
          id="util-cidr"
          value={cidrInput}
          onChange={(e) => setCidrInput(e.target.value)}
        />
        {subnetInfo.ok ? (
          <div className="grid gap-3 rounded-md border bg-muted/40 p-3 text-xs sm:grid-cols-3">
            <div>
              <p className="text-muted-foreground">Network / Broadcast</p>
              <p className="font-mono">
                {subnetInfo.info.networkAddress} –{" "}
                {subnetInfo.info.broadcastAddress}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Usable Host Range</p>
              <p className="font-mono">
                {subnetInfo.info.firstUsableHost} –{" "}
                {subnetInfo.info.lastUsableHost}
              </p>
            </div>
            <div>
              <p className="text-muted-foreground">Netmask / Usable Hosts</p>
              <p className="font-mono">
                {subnetInfo.info.netmask} ({subnetInfo.info.usableHosts} hosts)
              </p>
            </div>
          </div>
        ) : (
          <p className="text-xs text-destructive">{subnetInfo.error}</p>
        )}
      </TabsContent>

      <TabsContent value="ua" className="space-y-3">
        <Label htmlFor="util-ua">User-Agent String</Label>
        <Textarea
          id="util-ua"
          rows={3}
          value={uaInput}
          onChange={(e) => setUaInput(e.target.value)}
        />
        <div className="grid gap-3 rounded-md border bg-muted/40 p-3 text-xs sm:grid-cols-3">
          <div>
            <p className="text-muted-foreground">Browser / Client</p>
            <p className="font-medium">{parsedUa.browser}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Operating System</p>
            <p className="font-medium">{parsedUa.os}</p>
          </div>
          <div>
            <p className="text-muted-foreground">Device Class</p>
            <p className="font-medium">{parsedUa.deviceType}</p>
          </div>
        </div>
      </TabsContent>
    </Tabs>
  );
}
