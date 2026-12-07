"use client";

import {
  ArrowUpRight,
  Download,
  Plus,
  Search,
  ShieldAlert,
  Trash2,
} from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState, useTransition } from "react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { defangText } from "@/lib/osint/client-tools";
import {
  createIoc,
  deleteIocById,
  type SerializedIoc,
} from "@/lib/server/iocs.server";

interface Props {
  iocs: SerializedIoc[];
  cases: Array<{ _id: string; title: string }>;
}

function getIocPivotHref(ioc: SerializedIoc): string | null {
  const q = encodeURIComponent(ioc.value);
  switch (ioc.type) {
    case "ip":
      return `/dashboard/tools/ip-lookup?q=${q}`;
    case "domain":
      return `/dashboard/tools/domain-lookup?q=${q}`;
    case "url":
      return `/dashboard/tools/url-analyzer?q=${q}`;
    case "email":
      return `/dashboard/tools/email-validator?q=${q}`;
    default:
      return null;
  }
}

export default function IocsWorkspace({ iocs, cases }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [defangDisplay, setDefangDisplay] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);

  const [type, setType] = useState<SerializedIoc["type"]>("domain");
  const [value, setValue] = useState("");
  const [severity, setSeverity] = useState<SerializedIoc["severity"]>("medium");
  const [tlp, setTlp] = useState<SerializedIoc["tlp"]>("TLP:AMBER");
  const [source, setSource] = useState("Analyst Observation");
  const [caseId, setCaseId] = useState("");
  const [notes, setNotes] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return iocs.filter((item) => {
      if (typeFilter !== "all" && item.type !== typeFilter) return false;
      if (!q) return true;
      return (
        item.value.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.notes.toLowerCase().includes(q)
      );
    });
  }, [iocs, search, typeFilter]);

  function handleExportStixBundle() {
    const stixObjects = filtered.map((ioc) => ({
      type: "indicator",
      spec_version: "2.1",
      id: `indicator--${ioc._id}`,
      created: ioc.createdAt,
      name: `${ioc.type.toUpperCase()}: ${ioc.value}`,
      description: ioc.notes,
      indicator_types: ["malicious-activity"],
      labels: [ioc.severity, ioc.tlp, ...ioc.tags],
      pattern_type: "stix",
      pattern: `[${ioc.type}:value = '${ioc.value}']`,
    }));

    const blob = new Blob(
      [
        JSON.stringify(
          { type: "bundle", id: "bundle--osint-engine", objects: stixObjects },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "osint-engine-iocs-stix.json";
    a.click();
    URL.revokeObjectURL(url);
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createIoc({
        type,
        value,
        severity,
        tlp,
        source,
        notes,
        caseId: caseId || undefined,
      });

      if (res.success) {
        toast.success(res.message);
        setValue("");
        setNotes("");
        setDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-2xl font-bold">
          <ShieldAlert className="size-6" />
          Threat Intelligence & IOC Repository
        </CardTitle>
        <CardDescription>
          Track Indicators of Compromise (IPs, domains, URLs, hashes, emails,
          CVEs) with TLP classification and STIX 2.1 JSON export.
        </CardDescription>
        <CardAction className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => setDefangDisplay((prev) => !prev)}
          >
            {defangDisplay ? "Show Raw IOCs" : "Defang IOCs"}
          </Button>
          <Button
            variant="outline"
            disabled={filtered.length === 0}
            onClick={handleExportStixBundle}
          >
            <Download className="mr-1.5 size-4" />
            Export STIX JSON
          </Button>
          <Button onClick={() => setDialogOpen(true)}>
            <Plus className="mr-1.5 size-4" />
            Add IOC
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-4">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
            <Input
              placeholder="Filter indicators by value, source, or notes..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9"
            />
          </div>
          <select
            aria-label="Filter IOC type"
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="rounded-md border bg-background px-3 py-2 text-sm"
          >
            <option value="all">All Indicators ({iocs.length})</option>
            <option value="ip">IP</option>
            <option value="domain">Domain</option>
            <option value="url">URL</option>
            <option value="hash">File Hash</option>
            <option value="email">Email</option>
            <option value="cve">CVE</option>
          </select>
        </div>

        {filtered.length === 0 ? (
          <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
            No indicators stored yet. Add an IOC or save findings from an OSINT
            tool.
          </div>
        ) : (
          <div
            role="region"
            aria-label="IOC database table"
            className="overflow-x-auto rounded-lg border"
          >
            <table className="w-full text-left text-sm">
              <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                <tr>
                  <th className="px-4 py-2.5 font-medium">Indicator</th>
                  <th className="px-4 py-2.5 font-medium">Type</th>
                  <th className="px-4 py-2.5 font-medium">Severity</th>
                  <th className="px-4 py-2.5 font-medium">TLP</th>
                  <th className="px-4 py-2.5 font-medium">Source</th>
                  <th className="px-4 py-2.5 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {filtered.map((ioc) => {
                  const pivot = getIocPivotHref(ioc);
                  const displayed =
                    defangDisplay &&
                    (ioc.type === "url" ||
                      ioc.type === "domain" ||
                      ioc.type === "ip" ||
                      ioc.type === "email")
                      ? defangText(ioc.value)
                      : ioc.value;

                  return (
                    <tr key={ioc._id}>
                      <td className="max-w-xs break-all px-4 py-3 font-mono text-xs">
                        {displayed}
                      </td>
                      <td className="px-4 py-3">
                        <Badge variant="outline" className="uppercase">
                          {ioc.type}
                        </Badge>
                      </td>
                      <td className="px-4 py-3">
                        <Badge
                          variant={
                            ioc.severity === "critical" ||
                            ioc.severity === "high"
                              ? "destructive"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {ioc.severity}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs">{ioc.tlp}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">
                        {ioc.source || "—"}
                      </td>
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          {pivot && (
                            <Link href={pivot}>
                              <Button variant="outline" size="sm">
                                Investigate
                                <ArrowUpRight className="ml-1 size-3.5" />
                              </Button>
                            </Link>
                          )}
                          <Button
                            variant="ghost"
                            size="icon-sm"
                            disabled={isPending}
                            aria-label="Delete IOC"
                            onClick={() =>
                              startTransition(async () => {
                                const res = await deleteIocById(ioc._id);
                                if (res.success) {
                                  toast.success(res.message);
                                  router.refresh();
                                } else {
                                  toast.error(res.message);
                                }
                              })
                            }
                          >
                            <Trash2 className="size-4 text-destructive" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>

      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Threat Indicator (IOC)</DialogTitle>
            <DialogDescription>
              Record a technical indicator with severity and TLP handling level.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreate} className="space-y-3">
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ioc-type">Type</Label>
                <select
                  id="ioc-type"
                  value={type}
                  onChange={(e) =>
                    setType(e.target.value as SerializedIoc["type"])
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="domain">Domain</option>
                  <option value="ip">IP</option>
                  <option value="url">URL</option>
                  <option value="hash">File Hash</option>
                  <option value="email">Email</option>
                  <option value="cve">CVE</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="ioc-sev">Severity</Label>
                <select
                  id="ioc-sev"
                  value={severity}
                  onChange={(e) =>
                    setSeverity(e.target.value as SerializedIoc["severity"])
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ioc-val">Indicator Value</Label>
              <Input
                id="ioc-val"
                required
                placeholder="e.g. 203.0.113.10 or CVE-2024-3094"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ioc-tlp">TLP</Label>
                <select
                  id="ioc-tlp"
                  value={tlp}
                  onChange={(e) =>
                    setTlp(e.target.value as SerializedIoc["tlp"])
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="TLP:CLEAR">TLP:CLEAR</option>
                  <option value="TLP:GREEN">TLP:GREEN</option>
                  <option value="TLP:AMBER">TLP:AMBER</option>
                  <option value="TLP:RED">TLP:RED</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="ioc-case">Case (Optional)</Label>
                <select
                  id="ioc-case"
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="">Global Repository</option>
                  {cases.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ioc-source">Source</Label>
              <Input
                id="ioc-source"
                value={source}
                onChange={(e) => setSource(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ioc-notes">Analyst Notes</Label>
              <Textarea
                id="ioc-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Add Indicator"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </Card>
  );
}
