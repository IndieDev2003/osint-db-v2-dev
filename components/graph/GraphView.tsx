
// "use client";

// import { useEffect, useMemo, useState } from "react";

// import {
//     ReactFlow,
//     Background,
//     Controls,
//     MiniMap,
//     Panel,
//     useNodesState,
//     useEdgesState,
//     type Node,
// } from "@xyflow/react";

// import "@xyflow/react/dist/style.css";
// import "@xyflow/react/dist/xy-theme.css";

// import { Loader2, RefreshCw } from "lucide-react";

// import { useCaseGraph } from "@/hooks/use-case-graph";
// import { buildInvestigationGraph } from "@/lib/graph/graph-builder";
// import { layoutInvestigationGraph } from "@/lib/graph/graph-layout";
// import { graphNodeTypes } from "./graph-nodes";

// interface GraphViewProps {
//     caseId: string;
// }

// export default function GraphView({
//     caseId,
// }: GraphViewProps) {
//     const { data, isLoading, isError, error, refetch } =
//         useCaseGraph(caseId);

//     const [nodes, setNodes, onNodesChange] = useNodesState([]);
//     const [edges, setEdges, onEdgesChange] = useEdgesState([]);

//     const [selectedNode, setSelectedNode] =
//         useState<Node | null>(null);

//     const graph = useMemo(() => {
//         if (!data?.case) return null;

//         const generated = buildInvestigationGraph(
//             data.case,
//             data.persons ?? [],
//             data.evidences ?? []
//         );

//         const layouted = layoutInvestigationGraph(
//             generated.nodes,
//             generated.edges
//         );

//         return {
//             ...layouted,
//             stats: generated.stats,
//         };
//     }, [data]);

//     useEffect(() => {
//         if (!graph) return;

//         setNodes(graph.nodes);
//         setEdges(graph.edges);
//         setSelectedNode(null);
//     }, [graph, setNodes, setEdges]);

//     if (isLoading) {
//         return (
//             <div className="flex h-[650px] items-center justify-center">
//                 <Loader2 className="mr-2 size-5 animate-spin" />
//                 Loading investigation graph...
//             </div>
//         );
//     }

//     if (isError) {
//         return (
//             <div className="flex h-[400px] flex-col items-center justify-center gap-3">
//                 <p className="text-sm text-destructive">
//                     {error instanceof Error
//                         ? error.message
//                         : "Failed to load graph"}
//                 </p>

//                 <button
//                     onClick={() => refetch()}
//                     className="rounded-md border px-4 py-2 text-sm"
//                 >
//                     Retry
//                 </button>
//             </div>
//         );
//     }

//     if (!graph) return null;

//     return (
//         <div className="relative h-[750px] w-full overflow-hidden rounded-xl border bg-background">

//             <ReactFlow
//                 nodes={nodes}
//                 edges={edges}
//                 nodeTypes={graphNodeTypes}
//                 onNodesChange={onNodesChange}
//                 onEdgesChange={onEdgesChange}
//                 onNodeClick={(_, node) => setSelectedNode(node)}
//                 onPaneClick={() => setSelectedNode(null)}
//                 fitView
//                 fitViewOptions={{ padding: 0.2 }}
//                 minZoom={0.1}
//                 maxZoom={2}
//                 nodesConnectable={false}
//                 nodesDraggable
//                 elementsSelectable
//                 defaultEdgeOptions={{
//                     type: "smoothstep",
//                     animated: false,
//                     style: {
//                         strokeWidth: 1.5,
//                     },
//                 }}
//             >
//                 <Background gap={20} size={1} />
//                 <Controls />
//                 <MiniMap
//                     pannable
//                     zoomable
//                     nodeStrokeWidth={3}
//                 />

//                 <Panel position="top-left">
//                     <div className="rounded-lg border bg-background/95 p-3 shadow-md backdrop-blur">
//                         <h3 className="text-sm font-semibold">
//                             Investigation Graph
//                         </h3>

//                         <p className="text-xs text-muted-foreground">
//                             {data?.case.title}
//                         </p>

//                         <div className="mt-3 grid grid-cols-2 gap-x-5 gap-y-2 text-xs">
//                             <span>Persons</span>
//                             <strong>{graph.stats.persons}</strong>

//                             <span>Evidence</span>
//                             <strong>{graph.stats.totalEvidence}</strong>

//                             <span>Universal</span>
//                             <strong>{graph.stats.universalEvidence}</strong>

//                             <span>Personal</span>
//                             <strong>{graph.stats.personalEvidence}</strong>

//                             <span>Nodes</span>
//                             <strong>{graph.stats.totalNodes}</strong>

//                             <span>Connections</span>
//                             <strong>{graph.stats.totalEdges}</strong>
//                         </div>
//                     </div>
//                 </Panel>

//                 <Panel position="top-right">
//                     <button
//                         onClick={() => refetch()}
//                         className="flex items-center gap-2 rounded-md border bg-background px-3 py-2 text-xs shadow"
//                     >
//                         <RefreshCw className="size-3" />
//                         Refresh graph
//                     </button>
//                 </Panel>

//                 {selectedNode && (
//                     <Panel position="bottom-right">
//                         <div className="w-64 rounded-lg border bg-background p-3 shadow-lg">
//                             <div className="flex items-center justify-between">
//                                 <h3 className="text-sm font-semibold">
//                                     Node details
//                                 </h3>

//                                 <button
//                                     onClick={() => setSelectedNode(null)}
//                                     className="text-xs text-muted-foreground"
//                                 >
//                                     Close
//                                 </button>
//                             </div>

//                             <p className="mt-2 break-all text-xs text-muted-foreground">
//                                 ID: {selectedNode.id}
//                             </p>

//                             <p className="mt-1 text-xs">
//                                 Type: {selectedNode.type}
//                             </p>
//                         </div>
//                     </Panel>
//                 )}
//             </ReactFlow>
//         </div>
//     );
// }

import React from 'react'

type Props = {}

function GraphView({}: Props) {
  return (
    <div>GraphView</div>
  )
}

export default GraphView