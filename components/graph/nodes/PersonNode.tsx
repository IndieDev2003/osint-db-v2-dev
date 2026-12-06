
"use client";

import { Handle, Position, type NodeProps } from "@xyflow/react";
import type { PersonFlowNode } from "@/lib/types/graph.types";

export function PersonNode({ data }: NodeProps<PersonFlowNode>) {
    const person = data.person;

    return (
        <div className="w-[260px] rounded-xl border border-emerald-500/40 bg-background shadow-lg">
            <Handle type="target" position={Position.Top} />

            <div className="flex items-center gap-3 p-3">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-600">
                    <span className="font-bold">
                        {person.name.slice(0, 1).toUpperCase()}
                    </span>
                </div>

                <div className="min-w-0 flex-1">
                    <h3 className="truncate text-sm font-semibold">
                        {person.name}
                    </h3>
                    <p className="text-xs text-muted-foreground">
                        {person.role}
                    </p>
                </div>
            </div>

            <div className="space-y-2 border-t p-3">
                <div className="flex justify-between text-xs">
                    <span className="text-muted-foreground">Status</span>
                    <span className="capitalize">{person.status}</span>
                </div>

                {person.description && (
                    <p className="line-clamp-2 text-xs text-muted-foreground">
                        {person.description}
                    </p>
                )}

                <div className="flex flex-wrap gap-1">
                    {person.tags.slice(0, 3).map((tag:any) => (
                        <span
                            key={tag}
                            className="rounded bg-muted px-2 py-1 text-[10px]"
                        >
                            {tag}
                        </span>
                    ))}
                </div>
            </div>

            <Handle type="source" position={Position.Bottom} />
        </div>
    );
}
