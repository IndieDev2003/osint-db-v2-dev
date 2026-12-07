import { Handle, type NodeProps, Position } from "@xyflow/react";
import { Fingerprint } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import type { EntityFlowNode } from "@/lib/types/graph.types";

export function EntityNode({ data, selected }: NodeProps<EntityFlowNode>) {
  const { entity } = data;

  return (
    <div
      className={`w-[260px] rounded-xl border bg-background p-3.5 shadow-sm transition ${
        selected ? "ring-2 ring-primary" : "border-border"
      }`}
    >
      <Handle type="target" position={Position.Top} className="size-2.5!" />

      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="flex size-7 shrink-0 items-center justify-center rounded-md bg-emerald-500/15 text-emerald-700 dark:text-emerald-400">
            <Fingerprint className="size-4" />
          </div>
          <span className="text-[11px] font-semibold uppercase tracking-wide text-muted-foreground">
            {entity.type.replace("_", " ")}
          </span>
        </div>

        <Badge variant="outline" className="text-[10px] capitalize">
          {entity.confidence}
        </Badge>
      </div>

      <p className="mt-2 truncate text-sm font-semibold">{entity.name}</p>
      {entity.value !== entity.name && (
        <p className="truncate font-mono text-[11px] text-muted-foreground">
          {entity.value}
        </p>
      )}

      <div className="mt-2.5 flex items-center justify-between text-[10px] text-muted-foreground">
        <span className="capitalize">{entity.verificationStatus}</span>
        <span>{entity.tags.slice(0, 2).join(", ")}</span>
      </div>

      <Handle type="source" position={Position.Bottom} className="size-2.5!" />
    </div>
  );
}
