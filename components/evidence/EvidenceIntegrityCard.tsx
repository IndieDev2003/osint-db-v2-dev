"use client";

import {
  Check,
  Copy,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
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
import type {
  CustodyVerificationResult,
  SerializedCustodyEntry,
} from "@/lib/custody-chain";
import { updateEvidenceStatus } from "@/lib/server/evidences.server";

interface Props {
  evidenceId: string;
  currentStatus: "verified" | "unverified" | "under_review";
  fileHash: string | null;
  custodyEntries: SerializedCustodyEntry[];
  verification: CustodyVerificationResult;
}

export default function EvidenceIntegrityCard({
  evidenceId,
  currentStatus,
  fileHash,
  custodyEntries,
  verification,
}: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState(currentStatus);
  const [isPending, startTransition] = useTransition();

  async function copyHash() {
    if (!fileHash) return;
    await navigator.clipboard.writeText(fileHash);
    setCopied(true);
    toast.success("SHA-256 hash copied");
    setTimeout(() => setCopied(false), 1800);
  }

  function handleStatusChange(
    nextStatus: "verified" | "unverified" | "under_review",
  ) {
    startTransition(async () => {
      const res = await updateEvidenceStatus(evidenceId, nextStatus);
      if (res.success) {
        setStatus(nextStatus);
        toast.success(res.message);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <Card className="lg:col-span-2">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2">
          <CardTitle>Evidence Integrity & Chain of Custody</CardTitle>
          {verification.valid ? (
            <Badge variant="secondary" className="gap-1">
              <ShieldCheck className="size-3.5" />
              Hash Chain Intact ({verification.checkedCount} entries)
            </Badge>
          ) : (
            <Badge variant="destructive" className="gap-1">
              <ShieldAlert className="size-3.5" />
              Chain Anomaly at #{verification.brokenAtSequence}
            </Badge>
          )}
        </div>
        <CardDescription>
          Application-level hash-chained audit trail for tamper-evident custody
          tracking. Does not constitute legal admissibility on its own.
        </CardDescription>
        <CardAction className="flex flex-wrap gap-2">
          {(["unverified", "under_review", "verified"] as const).map((item) => (
            <Button
              key={item}
              size="sm"
              variant={status === item ? "default" : "outline"}
              disabled={isPending || status === item}
              onClick={() => handleStatusChange(item)}
              className="capitalize"
            >
              {item.replace("_", " ")}
            </Button>
          ))}
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-5">
        <div className="rounded-lg border bg-muted/40 p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-medium text-muted-foreground">
                SHA-256 Integrity Digest
              </p>
              <p className="mt-1 break-all font-mono text-xs">
                {fileHash || "No SHA-256 hash recorded for this evidence."}
              </p>
            </div>
            {fileHash && (
              <Button variant="outline" size="sm" onClick={copyHash}>
                {copied ? (
                  <Check className="mr-1.5 size-3.5" />
                ) : (
                  <Copy className="mr-1.5 size-3.5" />
                )}
                {copied ? "Copied" : "Copy Hash"}
              </Button>
            )}
          </div>
        </div>

        {custodyEntries.length === 0 ? (
          <div className="flex items-center gap-2 rounded-lg border border-dashed p-4 text-sm text-muted-foreground">
            <ShieldQuestion className="size-4 shrink-0" />
            <span>
              No custody audit entries recorded yet for this legacy item. Status
              changes or attachment accesses will start the hash chain.
            </span>
          </div>
        ) : (
          <div
            role="region"
            aria-label="Chain of custody audit log"
            className="overflow-x-auto rounded-lg border"
          >
            <table className="w-full text-left text-xs">
              <thead className="border-b bg-muted/50 text-muted-foreground">
                <tr>
                  <th className="px-3 py-2 font-medium">#</th>
                  <th className="px-3 py-2 font-medium">Action</th>
                  <th className="px-3 py-2 font-medium">Actor ID</th>
                  <th className="px-3 py-2 font-medium">Timestamp</th>
                  <th className="px-3 py-2 font-medium">Entry Hash</th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {custodyEntries.map((entry) => (
                  <tr key={entry._id}>
                    <td className="px-3 py-2 font-mono">{entry.sequence}</td>
                    <td className="px-3 py-2">
                      <Badge variant="outline" className="capitalize">
                        {entry.action.replace("_", " ")}
                      </Badge>
                    </td>
                    <td className="px-3 py-2 font-mono">{entry.actorId}</td>
                    <td className="px-3 py-2">
                      {new Date(entry.timestamp).toLocaleString()}
                    </td>
                    <td className="max-w-44 truncate px-3 py-2 font-mono text-muted-foreground">
                      {entry.entryHash}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
