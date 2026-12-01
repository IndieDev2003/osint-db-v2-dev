"use client";

import { memo } from "react";
import type { ComponentType } from "react";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import { Building2, BriefcaseBusiness, FileText, Globe2, Laptop, Mail, MapPin, Network, Phone, UserRound, AtSign, Link2, CircleHelp } from "lucide-react";
import { entityColor } from "@/lib/graph/graph.transform";
import type { EntityFlowNode } from "@/lib/graph/graph.types";

const icons: Record<string, ComponentType<{ className?: string }>> = {
  person: UserRound, organization: Building2, company: BriefcaseBusiness,
  email: Mail, phone: Phone, domain: Globe2, ip_address: Network,
  url: Link2, username: AtSign, social_account: AtSign, location: MapPin,
  file: FileText, device: Laptop, other: CircleHelp,
};

function EntityNode({ data, selected }: NodeProps<EntityFlowNode>) {
  const entity = data.entity;
  const Icon = icons[entity.type] ?? CircleHelp;
  const color = entityColor(entity.type);

  return (
    <div className={`min-w-52 max-w-64 rounded-xl border bg-card shadow-lg transition-all ${selected ? "ring-2 ring-primary ring-offset-2 ring-offset-background" : "hover:border-primary/60"}`}>
      <Handle type="target" position={Position.Left} className="!h-2.5 !w-2.5 !border-2 !border-background" style={{ background: color }} />
      <div className="flex items-center gap-2.5 px-3 py-3">
        <span className="flex size-9 shrink-0 items-center justify-center rounded-lg" style={{ color, backgroundColor: color + "20" }}>
          <Icon className="size-4" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold">{data.label}</p>
          <p className="mt-0.5 text-[10px] uppercase tracking-wider text-muted-foreground">{entity.type.replace("_", " ")}</p>
        </div>
      </div>
      {entity.tags.length > 0 && (
        <div className="flex flex-wrap gap-1 border-t px-3 py-2">
          {entity.tags.slice(0, 2).map((tag) => <span key={tag} className="rounded bg-muted px-1.5 py-0.5 text-[10px] text-muted-foreground">{tag}</span>)}
          {entity.tags.length > 2 && <span className="text-[10px] text-muted-foreground">+{entity.tags.length - 2}</span>}
        </div>
      )}
      <Handle type="source" position={Position.Right} className="!h-2.5 !w-2.5 !border-2 !border-background" style={{ background: color }} />
    </div>
  );
}

export default memo(EntityNode);
