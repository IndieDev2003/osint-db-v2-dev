"use client";

import {
  Background,
  Controls,
  MiniMap,
  Panel,
  ReactFlow,
  useEdgesState,
  useNodesState,
} from "@xyflow/react";
import "@xyflow/react/dist/style.css";
import {
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { type ElkDirection, layoutGraphWithElk } from "@/lib/graph/elk-layout";
import { buildInvestigationGraph } from "@/lib/graph/graph-builder";
import { useCaseGraph } from "@/lib/hooks/useCaseGraph";
import type {
  InvestigationEdge,
  InvestigationNode,
} from "@/lib/types/graph.types";
import { graphNodeTypes } from "./nodes/graph-nodes";

interface GraphViewProps {
  caseId: string;
}

export default function GraphView({ caseId }: GraphViewProps) {
  const { data, isLoading, isError, error, refetch } = useCaseGraph(caseId);

  const [nodes, setNodes, onNodesChange] = useNodesState<InvestigationNode>([]);
  const [edges, setEdges, onEdgesChange] = useEdgesState<InvestigationEdge>([]);
  const [selectedNode, setSelectedNode] = useState<InvestigationNode | null>(
    null,
  );
  const [direction, setDirection] = useState<ElkDirection>("DOWN");
  const [searchQuery, setSearchQuery] = useState("");
  const [showPersons, setShowPersons] = useState(true);
  const [showEntities, setShowEntities] = useState(true);
  const [showEvidence, setShowEvidence] = useState(true);
  const [layoutPending, setLayoutPending] = useState(false);

  const rawGraph = useMemo(() => {
    if (!data?.case) return null;

    const generated = buildInvestigationGraph(
      data.case,
      data.persons ?? [],
      data.evidences ?? [],
      data.entities ?? [],
      data.relationships ?? [],
    );

    const q = searchQuery.trim().toLowerCase();
    const filteredNodes = generated.nodes.filter((node) => {
      if (node.type === "personNode" && !showPersons) return false;
      if (node.type === "entityNode" && !showEntities) return false;
      if (node.type === "evidenceNode" && !showEvidence) return false;
      if (!q || node.type === "caseNode") return true;

      if (node.type === "personNode") {
        return node.data.person.name.toLowerCase().includes(q);
      }
      if (node.type === "entityNode") {
        return (
          node.data.entity.name.toLowerCase().includes(q) ||
          node.data.entity.value.toLowerCase().includes(q)
        );
      }
      if (node.type === "evidenceNode") {
        return node.data.evidence.title.toLowerCase().includes(q);
      }
      return true;
    });

    const visibleIds = new Set(filteredNodes.map((n) => n.id));
    const filteredEdges = generated.edges.filter(
      (e) => visibleIds.has(e.source) && visibleIds.has(e.target),
    );

    return {
      nodes: filteredNodes,
      edges: filteredEdges,
      stats: generated.stats,
    };
  }, [data, searchQuery, showPersons, showEntities, showEvidence]);

  useEffect(() => {
    if (!rawGraph) return;

    let cancelled = false;
    setLayoutPending(true);

    layoutGraphWithElk(rawGraph.nodes, rawGraph.edges, direction)
      .then((layouted) => {
        if (cancelled) return;
        setNodes(layouted.nodes);
        setEdges(layouted.edges);
        setSelectedNode(null);
      })
      .finally(() => {
        if (!cancelled) setLayoutPending(false);
      });

    return () => {
      cancelled = true;
    };
  }, [rawGraph, direction, setNodes, setEdges]);

  function handleExportGraph() {
    if (!rawGraph) return;
    const blob = new Blob(
      [
        JSON.stringify(
          {
            caseId,
            exportedAt: new Date().toISOString(),
            nodes: nodes.map((n) => ({
              id: n.id,
              type: n.type,
              position: n.position,
              data: n.data,
            })),
            edges,
          },
          null,
          2,
        ),
      ],
      { type: "application/json" },
    );
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `case-${caseId}-graph.json`;
    a.click();
    URL.revokeObjectURL(url);
  }

  if (isLoading) {
    return (
      <div className="flex h-[680px] items-center justify-center rounded-xl border bg-background">
        <Loader2 className="mr-2 size-5 animate-spin" />
        Loading investigation graph...
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex h-[420px] flex-col items-center justify-center gap-3 rounded-xl border bg-background">
        <p className="text-sm text-destructive">
          {error instanceof Error ? error.message : "Failed to load graph"}
        </p>
        <Button variant="outline" onClick={() => refetch()}>
          Retry
        </Button>
      </div>
    );
  }

  if (!rawGraph || !data?.case) return null;

  return (
    <div className="relative h-[760px] w-full overflow-hidden rounded-xl border bg-background">
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={graphNodeTypes}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={(_, node) => setSelectedNode(node as InvestigationNode)}
        onPaneClick={() => setSelectedNode(null)}
        fitView
        fitViewOptions={{ padding: 0.2 }}
        minZoom={0.1}
        maxZoom={2}
        nodesConnectable={false}
        nodesDraggable
        elementsSelectable
        defaultEdgeOptions={{
          type: "smoothstep",
          style: { strokeWidth: 1.5 },
        }}
      >
        <Background gap={20} size={1} />
        <Controls />
        <MiniMap pannable zoomable nodeStrokeWidth={3} />

        <Panel position="top-left">
          <div className="w-72 space-y-3 rounded-lg border bg-background/95 p-3 shadow-md backdrop-blur">
            <div>
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold">Investigation Graph</h3>
                {layoutPending && (
                  <Loader2 className="size-3.5 animate-spin text-muted-foreground" />
                )}
              </div>
              <p className="truncate text-xs text-muted-foreground">
                {data.case.title}
              </p>
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-2 left-2.5 size-3.5 text-muted-foreground" />
              <Input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter nodes..."
                className="h-8 pl-8 text-xs"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              <Button
                size="xs"
                variant={showPersons ? "default" : "outline"}
                onClick={() => setShowPersons((v) => !v)}
              >
                Persons ({rawGraph.stats.persons})
              </Button>
              <Button
                size="xs"
                variant={showEntities ? "default" : "outline"}
                onClick={() => setShowEntities((v) => !v)}
              >
                Entities ({rawGraph.stats.entities})
              </Button>
              <Button
                size="xs"
                variant={showEvidence ? "default" : "outline"}
                onClick={() => setShowEvidence((v) => !v)}
              >
                Evidence ({rawGraph.stats.totalEvidence})
              </Button>
            </div>

            <div className="grid grid-cols-2 gap-x-4 gap-y-1 border-t pt-2 text-xs">
              <span className="text-muted-foreground">Relationships</span>
              <strong>{rawGraph.stats.relationships}</strong>
              <span className="text-muted-foreground">Visible Nodes</span>
              <strong>{nodes.length}</strong>
              <span className="text-muted-foreground">Visible Edges</span>
              <strong>{edges.length}</strong>
            </div>
          </div>
        </Panel>

        <Panel position="top-right">
          <div className="flex flex-wrap items-center gap-2">
            <Button
              size="sm"
              variant="outline"
              onClick={() =>
                setDirection((d) => (d === "DOWN" ? "RIGHT" : "DOWN"))
              }
            >
              Layout: {direction === "DOWN" ? "Top-Down" : "Left-Right"}
            </Button>
            <Button size="sm" variant="outline" onClick={handleExportGraph}>
              <Download className="mr-1.5 size-3.5" />
              Export JSON
            </Button>
            <Button size="sm" variant="outline" onClick={() => refetch()}>
              <RefreshCw className="mr-1.5 size-3.5" />
              Refresh
            </Button>
          </div>
        </Panel>

        {selectedNode && (
          <Panel position="bottom-right">
            <div className="w-72 space-y-2 rounded-lg border bg-background p-3 shadow-lg">
              <div className="flex items-center justify-between">
                <Badge variant="outline" className="capitalize">
                  {selectedNode.type?.replace("Node", "")}
                </Badge>
                <button
                  type="button"
                  onClick={() => setSelectedNode(null)}
                  className="text-xs text-muted-foreground hover:text-foreground"
                >
                  Close
                </button>
              </div>

              {selectedNode.type === "caseNode" && (
                <p className="text-sm font-semibold">
                  {selectedNode.data.case.title}
                </p>
              )}

              {selectedNode.type === "personNode" && (
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold">
                    {selectedNode.data.person.name}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Role: {selectedNode.data.person.role || "Unspecified"}
                  </p>
                  <Link
                    href={`/dashboard/person/${selectedNode.data.person._id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Open Person Profile
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              )}

              {selectedNode.type === "entityNode" && (
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold">
                    {selectedNode.data.entity.name}
                  </p>
                  <p className="font-mono text-xs text-muted-foreground">
                    {selectedNode.data.entity.value}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    Type: {selectedNode.data.entity.type.replace("_", " ")} ·{" "}
                    {selectedNode.data.entity.confidence} confidence
                  </p>
                </div>
              )}

              {selectedNode.type === "evidenceNode" && (
                <div className="space-y-1.5">
                  <p className="text-sm font-semibold">
                    {selectedNode.data.evidence.title}
                  </p>
                  <p className="text-xs capitalize text-muted-foreground">
                    {selectedNode.data.evidence.type} ·{" "}
                    {selectedNode.data.evidence.status}
                  </p>
                  <Link
                    href={`/dashboard/evidence/${selectedNode.data.evidence._id}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-primary hover:underline"
                  >
                    Inspect Evidence & Custody
                    <ExternalLink className="size-3" />
                  </Link>
                </div>
              )}
            </div>
          </Panel>
        )}
      </ReactFlow>
    </div>
  );
}
