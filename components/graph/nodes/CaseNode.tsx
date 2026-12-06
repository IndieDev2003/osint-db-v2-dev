
"use client";

import { CaseFlowNode } from "@/lib/types/graph.types";
import { Handle, Position, type NodeProps } from "@xyflow/react";
import Link from "next/link";


export function CaseNode({ data }: NodeProps<CaseFlowNode>) {
    const item = data.case;

    return (
        <Link href={`/cases/${item._id}`}>
            <div className="w-[320px] rounded-xl border border-blue-500/40 bg-background shadow-xl">
                <Handle type="target" position={Position.Top} />

                <div className="rounded-t-xl bg-blue-600 p-3 text-white">
                    <div className="flex items-center justify-between">
                        <span className="text-xs font-semibold uppercase tracking-wider">
                            Investigation Case
                        </span>
                        <span className="text-xs">{item.priority}</span>
                    </div>

                    <h3 className="mt-2 text-lg font-bold">
                        {item.title}
                    </h3>
                </div>

                <div className="space-y-2 p-3">
                    <div className="flex justify-between text-xs">
                        <span className="text-muted-foreground">Status</span>
                        <span>{item.status.replace("_", " ")}</span>
                    </div>

                    {item.purpose && (
                        <p className="line-clamp-2 text-xs text-muted-foreground">
                            {item.purpose}
                        </p>
                    )}

                    <div className="flex flex-wrap gap-1">
                        {item.tags.slice(0, 4).map((tag: any) => (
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
        </Link>
    );
}
