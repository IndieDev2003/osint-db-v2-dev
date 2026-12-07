"use client";

import { BookmarkPlus, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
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
import type { ToolExecutionResult } from "@/lib/osint/types";
import { saveToolResultToInvestigation } from "@/lib/server/recon.server";

interface Props {
  result: ToolExecutionResult;
  toolSlug: string;
  cases: Array<{ _id: string; title: string }>;
}

export default function SaveToInvestigationDialog({
  result,
  toolSlug,
  cases,
}: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const [mode, setMode] = useState<"existing" | "new">(
    cases.length > 0 ? "existing" : "new",
  );
  const [caseId, setCaseId] = useState(cases[0]?._id ?? "");
  const [newCaseTitle, setNewCaseTitle] = useState(
    `Investigation: ${result.input.slice(0, 60)}`,
  );
  const [saveAs, setSaveAs] = useState<"evidence" | "recon" | "entity" | "ioc">(
    "evidence",
  );

  function handleSave(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await saveToolResultToInvestigation({
        caseId: mode === "existing" ? caseId : undefined,
        newCaseTitle: mode === "new" ? newCaseTitle : undefined,
        saveAs,
        toolSlug,
        toolName: result.toolName,
        target: result.input,
        summary: result.summary,
        resultData: result.data,
      });

      if (res.success) {
        toast.success(res.message);
        setOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <>
      <Button size="sm" onClick={() => setOpen(true)}>
        <BookmarkPlus className="mr-1.5 size-4" />
        Save to Investigation
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Save to Investigation</DialogTitle>
            <DialogDescription>
              Attach this reconnaissance snapshot to a case with source
              provenance and integrity hashing.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSave} className="space-y-4">
            <div className="space-y-1.5">
              <Label>Save Destination</Label>
              <div className="flex gap-2">
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "existing" ? "default" : "outline"}
                  disabled={cases.length === 0}
                  onClick={() => setMode("existing")}
                >
                  Existing Case ({cases.length})
                </Button>
                <Button
                  type="button"
                  size="sm"
                  variant={mode === "new" ? "default" : "outline"}
                  onClick={() => setMode("new")}
                >
                  Create New Case
                </Button>
              </div>
            </div>

            {mode === "existing" ? (
              <div className="space-y-1.5">
                <Label htmlFor="save-case-select">Select Case</Label>
                <select
                  id="save-case-select"
                  value={caseId}
                  onChange={(e) => setCaseId(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  {cases.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="save-new-case">New Case Title</Label>
                <Input
                  id="save-new-case"
                  required
                  value={newCaseTitle}
                  onChange={(e) => setNewCaseTitle(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-1.5">
              <Label htmlFor="save-as-select">Record Type</Label>
              <select
                id="save-as-select"
                value={saveAs}
                onChange={(e) =>
                  setSaveAs(
                    e.target.value as "evidence" | "recon" | "entity" | "ioc",
                  )
                }
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="evidence">
                  Evidence Record (with SHA-256 & Chain of Custody)
                </option>
                <option value="recon">Reconnaissance History Only</option>
                <option value="entity">Intelligence Entity</option>
                <option value="ioc">Threat Indicator (IOC)</option>
              </select>
            </div>

            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending && (
                  <Loader2 className="mr-1.5 size-4 animate-spin" />
                )}
                Save Record
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}
