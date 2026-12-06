
// "use client";

// import { useMemo } from "react";
// import { useParams } from "next/navigation";
// import { useQuery } from "@tanstack/react-query";

// import {
//   Background,
//   Controls,
//   MiniMap,
//   ReactFlow,
//   type Node,
//   type Edge,
//   MarkerType,
// } from "@xyflow/react";

// import "@xyflow/react/dist/style.css";

// import {
//   Card,
//   CardContent,
//   CardHeader,
//   CardTitle,
// } from "@/components/ui/card";

// import { getCaseById } from "@/lib/server/cases.server";
// import { getPersonsByCaseId } from "@/lib/server/persons.server";
// import { getEvidencebyCaseId } from "@/lib/server/evidences.server";

// type Person = {
//   _id: string;
//   caseId: string;
//   name: string;
//   role?: string;
//   status?: string;
//   description?: string;
// };

// type Evidence = {
//   _id: string | null;
//   caseId: string | null;
//   personId?: string | (string | null)[] | null;
//   personIds?: string[];
//   title: string;
//   type?: string;
//   status?: string;
//   source?: string;
// };

// export default function GraphViewPage() {
//   const params = useParams();
//   const id = params.id as string | undefined;

//   const { data: graphData, isLoading, error } = useQuery({
//     queryKey: ["case-graph", id],

//     queryFn: async () => {
//       const [caseResponse, personResponse, evidenceResponse] =
//         await Promise.all([
//           getCaseById(id!),
//           getPersonsByCaseId(id!),
//           getEvidencebyCaseId({ caseId: id! }),
//         ]);

//       if (!caseResponse?.success || !caseResponse.data) {
//         throw new Error("Case not found");
//       }

//       if (!personResponse?.success || !evidenceResponse?.success) {
//         throw new Error("Failed to load investigation data");
//       }

//       return {
//         caseData: caseResponse.data,
//         persons: personResponse.persons ?? [],
//         evidences: evidenceResponse.evidences ?? [],
//       };
//     },

//     enabled: Boolean(id),
//   });

//   const { nodes, edges, warnings } = useMemo(() => {
//     if (!graphData) {
//       return {
//         nodes: [] as Node[],
//         edges: [] as Edge[],
//         warnings: [] as string[],
//       };
//     }

//     const { caseData, persons, evidences } = graphData;

//     const nodes: Node[] = [];
//     const edges: Edge[] = [];
//     const warnings: string[] = [];

//     const validPersonIds = new Set(
//       persons.map((person: Person) => String(person._id))
//     );

//     // CASE NODE
//     nodes.push({
//       id: `case-${caseData._id}`,
//       type: "default",
//       position: { x: 0, y: 0 },
//       data: {
//         label: `CASE\n${caseData.title}`,
//       },
//       style: {
//         background: "#1e293b",
//         color: "#fff",
//         border: "2px solid #64748b",
//         borderRadius: "12px",
//         padding: "20px",
//         width: 260,
//         fontWeight: "bold",
//       },
//     });

//     // PERSON NODES
//     persons.forEach((person: Person, index: number) => {
//       const personNodeId = `person-${person._id}`;

//       nodes.push({
//         id: personNodeId,
//         type: "default",
//         position: { x: index * 300 - 300, y: 200 },
//         data: {
//           label: `PERSON\n${person.name}\n${person.role ?? "Unknown role"}\n${person.status ?? ""}`,
//         },
//         style: {
//           background: "#164e63",
//           color: "#fff",
//           border: "2px solid #06b6d4",
//           borderRadius: "10px",
//           padding: "15px",
//           width: 230,
//         },
//       });

//       edges.push({
//         id: `case-person-${person._id}`,
//         source: `case-${caseData._id}`,
//         target: personNodeId,
//         animated: true,
//         markerEnd: { type: MarkerType.ArrowClosed },
//       });
//     });

//     // EVIDENCE NODES
//     evidences.forEach((evidence: Evidence, index: number) => {
//       if (!evidence._id) {
//         warnings.push("An evidence record has no valid ID.");
//         return;
//       }

//       const evidenceNodeId = `evidence-${evidence._id}`;

//       nodes.push({
//         id: evidenceNodeId,
//         type: "default",
//         position: {
//           x: index * 280 - 300,
//           y: 450,
//         },
//         data: {
//           label: `EVIDENCE\n${evidence.title}\n${evidence.type ?? "Unknown type"}\n${evidence.status ?? ""}`,
//         },
//         style: {
//           background: "#422006",
//           color: "#fff",
//           border: "2px solid #f59e0b",
//           borderRadius: "10px",
//           padding: "15px",
//           width: 230,
//         },
//       });

//       const primaryPersonIds = Array.isArray(evidence.personId)
//         ? evidence.personId
//         : evidence.personId
//           ? [evidence.personId]
//           : [];

//       const referencedPersonIds = [
//         ...new Set(
//           [...primaryPersonIds, ...(evidence.personIds ?? [])]
//             .filter((personId): personId is string => Boolean(personId))
//             .map(String)
//         ),
//       ];

//       if (referencedPersonIds.length === 0) {
//         edges.push({
//           id: `case-evidence-${evidence._id}`,
//           source: `case-${caseData._id}`,
//           target: evidenceNodeId,
//           markerEnd: { type: MarkerType.ArrowClosed },
//         });

//         return;
//       }

//       let validConnections = 0;

//       referencedPersonIds.forEach((personId) => {
//         if (!validPersonIds.has(personId)) {
//           warnings.push(
//             `Evidence "${evidence.title}" references missing person ${personId}`
//           );
//           return;
//         }

//         edges.push({
//           id: `person-evidence-${personId}-${evidence._id}`,
//           source: `person-${personId}`,
//           target: evidenceNodeId,
//           markerEnd: { type: MarkerType.ArrowClosed },
//         });

//         validConnections++;
//       });

//       if (validConnections === 0) {
//         edges.push({
//           id: `case-evidence-unresolved-${evidence._id}`,
//           source: `case-${caseData._id}`,
//           target: evidenceNodeId,
//           style: {
//             stroke: "#ef4444",
//             strokeDasharray: "5 5",
//           },
//           label: "Unresolved association",
//         });
//       }
//     });

//     return { nodes, edges, warnings };
//   }, [graphData]);

//   if (isLoading) {
//     return <p>Loading investigation graph...</p>;
//   }

//   if (error) {
//     return <p>Failed to load investigation graph.</p>;
//   }

//   if (!graphData) {
//     return <p>Case not found.</p>;
//   }

//   return (
//     <Card>
//       <CardHeader>
//         <CardTitle>Investigation Graph</CardTitle>
//         <p className="text-sm text-muted-foreground">
//           {graphData.caseData.title}
//         </p>
//       </CardHeader>

//       <CardContent>
//         <div className="mb-4 flex flex-wrap gap-4 text-sm">
//           <span>Persons: {graphData.persons.length}</span>
//           <span>Evidence: {graphData.evidences.length}</span>
//           <span>Connections: {edges.length}</span>
//         </div>

//         {warnings.length > 0 && (
//           <div className="mb-4 rounded-md border border-red-500/40 bg-red-500/10 p-3">
//             <p className="font-semibold text-red-500">
//               Graph warnings
//             </p>

//             {warnings.map((warning, index) => (
//               <p key={index} className="text-sm">
//                 {warning}
//               </p>
//             ))}
//           </div>
//         )}

//         <div className="h-[650px] w-full overflow-hidden rounded-lg border">
//           <ReactFlow
//             nodes={nodes}
//             edges={edges}
//             fitView
//             fitViewOptions={{ padding: 0.2 }}
//             // nodesConnectable={false}
//             // elementsSelectable
//             elementsSelectable
//             nodesDraggable
//           >
//             <Controls />
//             <MiniMap />
//             <Background gap={20} color="#888" />
//           </ReactFlow>
//         </div>
//       </CardContent>
//     </Card>
//   );
// }

import React from 'react'

type Props = {}

function GraphPage({}: Props) {
  return (
    <div>Under Process</div>
  )
}

export default GraphPage