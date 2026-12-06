
"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { EvidenceFlowNode } from "@/lib/types/graph.types";

const typeIcons: Record<string, string> = {
    document: "DOC",
    image: "IMG",
    video: "VID",
    url: "URL",
    other: "FILE",
};

export function EvidenceNode({
    data,
}: NodeProps<EvidenceFlowNode>) {
    const { evidence, ownership, hasInvalidPersonReferences } = data;

    return (
        <div className="w-[250px] rounded-xl border border-sky-500/40 bg-background shadow-lg">
            <Handle type="target" position={Position.Top} />

            <div className="flex items-center gap-3 p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-sky-500/15 text-xs font-bold text-sky-600">
                    {typeIcons[evidence.type] ?? "FILE"}
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                        {evidence.title}
                    </h3>
                    <p className="text-xs capitalize text-muted-foreground">
                        {evidence.type}
                    </p>
                </div>
            </div>

            <div className="space-y-2 border-t p-3">
                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Ownership</span>
                    <span className="capitalize">{ownership}</span>
                </div>

                <div className="flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">Verification</span>
                    <span className="capitalize">
                        {evidence.status.replace("_", " ")}
                    </span>
                </div>

                {evidence.source && (
                    <p className="truncate text-xs text-muted-foreground">
                        Source: {evidence.source}
                    </p>
                )}

                {hasInvalidPersonReferences && (
                    <p className="text-xs text-amber-600">
                        Some person associations could not be resolved.
                    </p>
                )}
            </div>
        </div>
    );
}
