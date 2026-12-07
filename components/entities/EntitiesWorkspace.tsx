"use client";

import { ArrowUpRight, Link2, Plus, Search, Trash2 } from "lucide-react";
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
import {
  createEntity,
  createEntityRelationship,
  deleteEntityById,
  deleteRelationshipById,
  type SerializedEntity,
  type SerializedRelationship,
} from "@/lib/server/entities.server";

const ENTITY_TYPE_OPTIONS = [
  "person",
  "organization",
  "company",
  "domain",
  "ip_address",
  "email",
  "phone",
  "username",
  "website",
  "social_account",
  "location",
  "crypto_wallet",
  "file_hash",
  "threat_actor",
  "malware",
  "custom",
] as const;

function getPivotHref(entity: SerializedEntity): string | null {
  const q = encodeURIComponent(entity.value);
  switch (entity.type) {
    case "domain":
      return `/dashboard/tools/domain-lookup?q=${q}`;
    case "ip_address":
      return `/dashboard/tools/ip-lookup?q=${q}`;
    case "email":
      return `/dashboard/tools/email-validator?q=${q}`;
    case "username":
      return `/dashboard/tools/username-search?q=${q}`;
    case "website":
      return `/dashboard/tools/website-technology-checker?q=${q}`;
    case "crypto_wallet":
      return `/dashboard/tools/crypto-wallet-checker?q=${q}`;
    case "phone":
      return `/dashboard/tools/phone-analyzer?q=${q}`;
    default:
      return null;
  }
}

interface Props {
  entities: SerializedEntity[];
  relationships: SerializedRelationship[];
  cases: Array<{ _id: string; title: string }>;
}

export default function EntitiesWorkspace({
  entities,
  relationships,
  cases,
}: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  const [entityDialogOpen, setEntityDialogOpen] = useState(false);
  const [relDialogOpen, setRelDialogOpen] = useState(false);

  // New entity state
  const [name, setName] = useState("");
  const [value, setValue] = useState("");
  const [type, setType] =
    useState<(typeof ENTITY_TYPE_OPTIONS)[number]>("domain");
  const [confidence, setConfidence] = useState<"low" | "medium" | "high">(
    "medium",
  );
  const [caseId, setCaseId] = useState("");
  const [description, setDescription] = useState("");
  const [tagsText, setTagsText] = useState("");

  // New relationship state
  const [sourceId, setSourceId] = useState(entities[0]?._id ?? "");
  const [targetId, setTargetId] = useState(entities[1]?._id ?? "");
  const [relLabel, setRelLabel] = useState("ASSOCIATED_WITH");
  const [relOrigin, setRelOrigin] = useState<
    "observed" | "analyst_confirmed" | "ai_suggested"
  >("analyst_confirmed");
  const [relCaseId, setRelCaseId] = useState("");
  const [relNotes, setRelNotes] = useState("");

  const entityMap = useMemo(
    () => new Map(entities.map((e) => [e._id, e])),
    [entities],
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return entities.filter((e) => {
      if (typeFilter !== "all" && e.type !== typeFilter) return false;
      if (!q) return true;
      return (
        e.name.toLowerCase().includes(q) ||
        e.value.toLowerCase().includes(q) ||
        e.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [entities, search, typeFilter]);

  function handleCreateEntity(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createEntity({
        name,
        value: value || name,
        type,
        confidence,
        description,
        caseId: caseId || undefined,
        tags: tagsText
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean),
      });

      if (res.success) {
        toast.success(res.message);
        setName("");
        setValue("");
        setDescription("");
        setTagsText("");
        setEntityDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  function handleCreateRelationship(e: React.FormEvent) {
    e.preventDefault();
    startTransition(async () => {
      const res = await createEntityRelationship({
        sourceEntityId: sourceId,
        targetEntityId: targetId,
        type: relLabel.toUpperCase().replace(/\s+/g, "_"),
        label: relLabel,
        origin: relOrigin,
        caseId: relCaseId || undefined,
        notes: relNotes,
      });

      if (res.success) {
        toast.success(res.message);
        setRelNotes("");
        setRelDialogOpen(false);
        router.refresh();
      } else {
        toast.error(res.message);
      }
    });
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-2xl font-bold">
            Entity & Relationship Intelligence
          </CardTitle>
          <CardDescription>
            Manage structured entities across investigations and record
            explicit, evidence-backed relationships.
          </CardDescription>
          <CardAction className="flex flex-wrap gap-2">
            <Button
              variant="outline"
              disabled={entities.length < 2}
              onClick={() => {
                setSourceId(entities[0]?._id ?? "");
                setTargetId(entities[1]?._id ?? "");
                setRelDialogOpen(true);
              }}
            >
              <Link2 className="mr-1.5 size-4" />
              Link Entities
            </Button>
            <Button onClick={() => setEntityDialogOpen(true)}>
              <Plus className="mr-1.5 size-4" />
              Add Entity
            </Button>
          </CardAction>
        </CardHeader>

        <CardContent className="space-y-4">
          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute top-2.5 left-3 size-4 text-muted-foreground" />
              <Input
                placeholder="Search entities by name, identifier, or tag..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-9"
              />
            </div>
            <select
              aria-label="Filter by entity type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="rounded-md border bg-background px-3 py-2 text-sm"
            >
              <option value="all">All Types ({entities.length})</option>
              {ENTITY_TYPE_OPTIONS.map((opt) => (
                <option key={opt} value={opt}>
                  {opt.replace("_", " ")}
                </option>
              ))}
            </select>
          </div>

          {filtered.length === 0 ? (
            <div className="rounded-lg border border-dashed p-10 text-center text-sm text-muted-foreground">
              No entities match your filter. Add an entity or save one directly
              from any OSINT tool.
            </div>
          ) : (
            <div
              role="region"
              aria-label="Entities table"
              className="overflow-x-auto rounded-lg border"
            >
              <table className="w-full text-left text-sm">
                <thead className="border-b bg-muted/50 text-xs text-muted-foreground">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">Name / Value</th>
                    <th className="px-4 py-2.5 font-medium">Type</th>
                    <th className="px-4 py-2.5 font-medium">Confidence</th>
                    <th className="px-4 py-2.5 font-medium">Status</th>
                    <th className="px-4 py-2.5 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {filtered.map((entity) => {
                    const pivotHref = getPivotHref(entity);
                    return (
                      <tr key={entity._id}>
                        <td className="px-4 py-3">
                          <p className="font-medium">{entity.name}</p>
                          {entity.value !== entity.name && (
                            <p className="font-mono text-xs text-muted-foreground">
                              {entity.value}
                            </p>
                          )}
                          {entity.description && (
                            <p className="mt-1 line-clamp-1 text-xs text-muted-foreground">
                              {entity.description}
                            </p>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="outline" className="capitalize">
                            {entity.type.replace("_", " ")}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 capitalize">
                          {entity.confidence}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant="secondary" className="capitalize">
                            {entity.verificationStatus}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex items-center gap-2">
                            {pivotHref && (
                              <Link href={pivotHref}>
                                <Button variant="outline" size="sm">
                                  Pivot
                                  <ArrowUpRight className="ml-1 size-3.5" />
                                </Button>
                              </Link>
                            )}
                            <Button
                              variant="ghost"
                              size="icon-sm"
                              disabled={isPending}
                              aria-label={`Delete ${entity.name}`}
                              onClick={() =>
                                startTransition(async () => {
                                  const res = await deleteEntityById(
                                    entity._id,
                                  );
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
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Explicit Entity Relationships</CardTitle>
          <CardDescription>
            Relationships distinguish observed facts, analyst confirmations, and
            AI suggestions rather than inferring links from co-occurrence.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {relationships.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No explicit entity relationships recorded yet.
            </p>
          ) : (
            <div className="space-y-2">
              {relationships.map((rel) => {
                const src = entityMap.get(rel.sourceEntityId);
                const tgt = entityMap.get(rel.targetEntityId);
                return (
                  <div
                    key={rel._id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-3 text-sm"
                  >
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium">
                        {src?.name ?? rel.sourceEntityId}
                      </span>
                      <Badge variant="outline">{rel.label}</Badge>
                      <span className="font-medium">
                        {tgt?.name ?? rel.targetEntityId}
                      </span>
                      <Badge variant="secondary" className="capitalize">
                        {rel.origin.replace("_", " ")}
                      </Badge>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon-sm"
                      disabled={isPending}
                      aria-label="Delete relationship"
                      onClick={() =>
                        startTransition(async () => {
                          const res = await deleteRelationshipById(rel._id);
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
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Add Entity Dialog */}
      <Dialog open={entityDialogOpen} onOpenChange={setEntityDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Intelligence Entity</DialogTitle>
            <DialogDescription>
              Store an entity identifier and optionally link it to an
              investigation case.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateEntity} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="ent-name">Name / Label</Label>
              <Input
                id="ent-name"
                required
                placeholder="e.g. suspicious-domain.org"
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ent-value">Identifier Value</Label>
              <Input
                id="ent-value"
                placeholder="Defaults to name if omitted"
                value={value}
                onChange={(e) => setValue(e.target.value)}
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="ent-type">Entity Type</Label>
                <select
                  id="ent-type"
                  value={type}
                  onChange={(e) =>
                    setType(
                      e.target.value as (typeof ENTITY_TYPE_OPTIONS)[number],
                    )
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  {ENTITY_TYPE_OPTIONS.map((opt) => (
                    <option key={opt} value={opt}>
                      {opt.replace("_", " ")}
                    </option>
                  ))}
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="ent-conf">Confidence</Label>
                <select
                  id="ent-conf"
                  value={confidence}
                  onChange={(e) =>
                    setConfidence(e.target.value as "low" | "medium" | "high")
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ent-case">Link to Case (Optional)</Label>
              <select
                id="ent-case"
                value={caseId}
                onChange={(e) => setCaseId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                <option value="">No specific case</option>
                {cases.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="ent-tags">Tags (comma-separated)</Label>
              <Input
                id="ent-tags"
                placeholder="infrastructure, phishing"
                value={tagsText}
                onChange={(e) => setTagsText(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="ent-desc">Description</Label>
              <Textarea
                id="ent-desc"
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Saving..." : "Save Entity"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Link Entities Dialog */}
      <Dialog open={relDialogOpen} onOpenChange={setRelDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Entity Relationship</DialogTitle>
            <DialogDescription>
              Connect two entities with explicit provenance.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateRelationship} className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="rel-src">Source Entity</Label>
              <select
                id="rel-src"
                value={sourceId}
                onChange={(e) => setSourceId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {entities.map((ent) => (
                  <option key={ent._id} value={ent._id}>
                    {ent.name} ({ent.type})
                  </option>
                ))}
              </select>
            </div>
            <div className="space-y-1">
              <Label htmlFor="rel-label">Relationship Label</Label>
              <Input
                id="rel-label"
                required
                placeholder="RESOLVES_TO, OWNS, OPERATES..."
                value={relLabel}
                onChange={(e) => setRelLabel(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <Label htmlFor="rel-tgt">Target Entity</Label>
              <select
                id="rel-tgt"
                value={targetId}
                onChange={(e) => setTargetId(e.target.value)}
                className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              >
                {entities.map((ent) => (
                  <option key={ent._id} value={ent._id}>
                    {ent.name} ({ent.type})
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <Label htmlFor="rel-origin">Origin</Label>
                <select
                  id="rel-origin"
                  value={relOrigin}
                  onChange={(e) =>
                    setRelOrigin(
                      e.target.value as
                        | "observed"
                        | "analyst_confirmed"
                        | "ai_suggested",
                    )
                  }
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="observed">Observed</option>
                  <option value="analyst_confirmed">Analyst Confirmed</option>
                  <option value="ai_suggested">AI Suggested</option>
                </select>
              </div>
              <div className="space-y-1">
                <Label htmlFor="rel-case">Case (Optional)</Label>
                <select
                  id="rel-case"
                  value={relCaseId}
                  onChange={(e) => setRelCaseId(e.target.value)}
                  className="w-full rounded-md border bg-background px-3 py-2 text-sm"
                >
                  <option value="">Workspace-wide</option>
                  {cases.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.title}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div className="space-y-1">
              <Label htmlFor="rel-notes">Notes</Label>
              <Textarea
                id="rel-notes"
                rows={2}
                value={relNotes}
                onChange={(e) => setRelNotes(e.target.value)}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isPending}>
                {isPending ? "Linking..." : "Create Relationship"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
