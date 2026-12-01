"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import type { FormEvent, MouseEvent, ReactNode } from "react";
import {
  Background, BackgroundVariant, Controls, MiniMap,
  ReactFlow, useEdgesState, useNodesState, useReactFlow,
  type Connection, type Edge, type Node,
} from "@xyflow/react";
import ELK from "elkjs/lib/elk.bundled.js";
import { toast } from "sonner";
import {
  AlignHorizontalDistributeCenter, Download, Expand, Filter, Focus,
  GitBranch, Link2, LoaderCircle, Plus, RefreshCw, Save, Search,
  Trash2, Upload, X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ENTITY_TYPES, RELATIONSHIP_TYPES, type EntityType, type GraphEntity, type GraphRelationship, type RelationshipType } from "@/lib/graph/graph.types";
import { entityColor, toFlowGraph } from "@/lib/graph/graph.transform";
import {
  createEntity, createRelationship, deleteEntity,
  deleteRelationship, getGraphData, getGraphLayout, importGraphData,
  removeEntityFromCase, saveGraphLayout, updateEntity,
} from "@/lib/server/graph.server";
import EntityNode from "./EntityNode";

type Props = { caseId?: string; initialEntities: GraphEntity[]; initialRelationships: GraphRelationship[] };
const nodeTypes = { entity: EntityNode };
const elk = new ELK();

function Field({ label, children }: { label: string; children: ReactNode }) {
  return <label className="grid gap-1.5 text-xs font-medium text-muted-foreground">{label}{children}</label>;
}

export default function EntityGraph({ caseId, initialEntities, initialRelationships }: Props) {
  const initial = useMemo(() => toFlowGraph(initialEntities, initialRelationships), [initialEntities, initialRelationships]);
  const [nodes, setNodes, onNodesChange] = useNodesState(initial.nodes);
  const [edges, setEdges, onEdgesChange] = useEdgesState(initial.edges);
  const [entities, setEntities] = useState(initialEntities);
  const [relationships, setRelationships] = useState(initialRelationships);
  const [selectedNode, setSelectedNode] = useState<GraphEntity | null>(null);
  const [selectedRelationship, setSelectedRelationship] = useState<GraphRelationship | null>(null);
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState("all");
  const [showEntityForm, setShowEntityForm] = useState(false);
  const [editingEntity, setEditingEntity] = useState(false);
  const [showRelationshipForm, setShowRelationshipForm] = useState(false);
  const [showImport, setShowImport] = useState(false);
  const [busy, setBusy] = useState(false);
  const [pendingConnection, setPendingConnection] = useState<Connection | null>(null);
  const [entityForm, setEntityForm] = useState({ name: "", type: "person" as EntityType, description: "", tags: "" });
  const [relationshipForm, setRelationshipForm] = useState({ type: "ASSOCIATED_WITH" as RelationshipType, label: "", description: "", confidence: "70", evidenceIds: "" });
  const [importText, setImportText] = useState("");
  const [layoutName] = useState("Default");
  const { fitView, getViewport, setViewport } = useReactFlow();

  useEffect(() => {
    setEntities(initialEntities);
    setRelationships(initialRelationships);
    const graph = toFlowGraph(initialEntities, initialRelationships);
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, [initialEntities, initialRelationships, setNodes, setEdges]);

  useEffect(() => {
    let active = true;
    getGraphLayout(caseId).then((result) => {
      if (!active || !result.success || !result.layout) return;
      setNodes((current) => current.map((node) => {
        const position = result.layout?.nodes.find((item) => item.id === node.id);
        return position ? { ...node, position: { x: position.x, y: position.y } } : node;
      }));
      if (result.layout.viewport) setViewport(result.layout.viewport);
    });
    return () => { active = false; };
  }, [caseId, setNodes, setViewport]);

  const refresh = useCallback(async () => {
    const result = await getGraphData({ caseId, limit: 500 });
    if (!result.success) { toast.error(result.message); return; }
    setEntities(result.entities);
    setRelationships(result.relationships);
    const graph = toFlowGraph(result.entities, result.relationships);
    setNodes(graph.nodes);
    setEdges(graph.edges);
  }, [caseId, setNodes, setEdges]);

  const visibleNodes = useMemo(() => nodes.filter((node) => {
    const entity = node.data.entity;
    return (typeFilter === "all" || entity.type === typeFilter) &&
      (!search || entity.name.toLowerCase().includes(search.toLowerCase()));
  }), [nodes, search, typeFilter]);

  const visibleIds = useMemo(() => new Set(visibleNodes.map((node) => node.id)), [visibleNodes]);
  const visibleEdges = useMemo(() => edges.filter((edge) => visibleIds.has(edge.source) && visibleIds.has(edge.target)), [edges, visibleIds]);

  const onConnect = useCallback((connection: Connection) => {
    setPendingConnection(connection);
    setRelationshipForm({ type: "ASSOCIATED_WITH", label: "", description: "", confidence: "70", evidenceIds: "" });
    setShowRelationshipForm(true);
  }, []);

  const addNewEntity = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    const payload = { ...entityForm, tags: entityForm.tags.split(",").map((tag) => tag.trim()).filter(Boolean) };
    const result = editingEntity && selectedNode
      ? await updateEntity(selectedNode._id, payload)
      : await createEntity(payload, caseId);
    setBusy(false);
    if (!result.success) { toast.error(result.message); return; }
    toast.success(result.message);
    setShowEntityForm(false);
    setEditingEntity(false);
    setSelectedNode(null);
    setEntityForm({ name: "", type: "person", description: "", tags: "" });
    await refresh();
  };

  const createEdge = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!pendingConnection?.source || !pendingConnection.target) return;
    setBusy(true);
    const result = await createRelationship({
      sourceEntityId: pendingConnection.source,
      targetEntityId: pendingConnection.target,
      type: relationshipForm.type,
      label: relationshipForm.label || relationshipForm.type,
      description: relationshipForm.description,
      confidence: relationshipForm.confidence ? Number(relationshipForm.confidence) : null,
      evidenceIds: relationshipForm.evidenceIds.split(",").map((id) => id.trim()).filter(Boolean),
      caseId: caseId ?? null,
    });
    setBusy(false);
    if (!result.success) { toast.error(result.message); return; }
    toast.success(result.message);
    setShowRelationshipForm(false);
    setPendingConnection(null);
    await refresh();
  };

  const runLayout = async () => {
    setBusy(true);
    try {
      const graph = await elk.layout({
        id: "root",
        layoutOptions: { "elk.algorithm": "layered", "elk.direction": "RIGHT", "elk.spacing.nodeNode": "70", "elk.layered.spacing.nodeNodeBetweenLayers": "100" },
        children: nodes.map((node) => ({ id: node.id, width: 220, height: 90 })),
        edges: edges.map((edge) => ({ id: edge.id, sources: [edge.source], targets: [edge.target] })),
      });
      setNodes((current) => current.map((node) => {
        const position = graph.children?.find((item) => item.id === node.id);
        return position ? { ...node, position: { x: position.x ?? 0, y: position.y ?? 0 } } : node;
      }));
      window.setTimeout(() => fitView({ padding: 0.2, duration: 350 }), 50);
    } catch { toast.error("Automatic layout failed."); }
    finally { setBusy(false); }
  };

  const saveLayout = async () => {
    setBusy(true);
    const result = await saveGraphLayout({
      caseId, name: layoutName,
      nodes: nodes.map((node) => ({ id: node.id, x: node.position.x, y: node.position.y })),
      viewport: getViewport(),
    });
    setBusy(false);
    result.success ? toast.success(result.message) : toast.error(result.message);
  };

  const removeSelectedEntity = async () => {
    if (!selectedNode || !window.confirm("Delete this entity and all its relationships?")) return;
    setBusy(true);
    const result = caseId
      ? await removeEntityFromCase(caseId, selectedNode._id)
      : await deleteEntity(selectedNode._id);
    setBusy(false);
    if (!result.success) { toast.error(result.message); return; }
    toast.success(result.message);
    setSelectedNode(null);
    await refresh();
  };

  const expandEntity = async () => {
    if (!selectedNode) return;
    setBusy(true);
    const result = await getGraphData({ caseId, limit: 500 });
    setBusy(false);
    if (!result.success) { toast.error(result.message); return; }
    const connected = result.relationships.filter((r) => r.sourceEntityId === selectedNode._id || r.targetEntityId === selectedNode._id);
    const ids = new Set([selectedNode._id, ...connected.flatMap((r) => [r.sourceEntityId, r.targetEntityId])]);
    const extra = result.entities.filter((entity) => ids.has(entity._id));
    const graph = toFlowGraph(extra, connected);
    setNodes((current) => {
      const byId = new Map(current.map((node) => [node.id, node]));
      graph.nodes.forEach((node) => { if (!byId.has(node.id)) byId.set(node.id, node); });
      return [...byId.values()];
    });
    setEdges((current) => {
      const byId = new Map(current.map((edge) => [edge.id, edge]));
      graph.edges.forEach((edge) => byId.set(edge.id, edge));
      return [...byId.values()];
    });
    toast.success("Direct connections displayed.");
  };

  const exportGraph = () => {
    const payload = { exportedAt: new Date().toISOString(), caseId: caseId ?? null, entities, relationships };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url; anchor.download = "osint-entity-graph.json"; anchor.click();
    URL.revokeObjectURL(url);
  };

  const importGraph = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    try {
      const parsed = JSON.parse(importText);
      if (!Array.isArray(parsed.entities)) throw new Error("JSON must contain an entities array.");
      setBusy(true);
      const result = await importGraphData({ entities: parsed.entities, relationships: parsed.relationships, caseId });
      setBusy(false);
      if (!result.success) { toast.error(result.message); return; }
      toast.success(`Imported ${result.importedEntities} entities and ${result.importedRelationships} relationships.`);
      setShowImport(false); setImportText(""); await refresh();
    } catch (error) {
      setBusy(false);
      toast.error(error instanceof Error ? error.message : "Invalid JSON.");
    }
  };

  const onNodeClick = (_: MouseEvent, node: Node) => {
    setSelectedNode((node.data as { entity: GraphEntity }).entity);
    setSelectedRelationship(null);
  };

  const onEdgeClick = (_: React.MouseEvent, edge: Edge) => {
    const relation = relationships.find((item) => item._id === edge.id);
    if (relation) { setSelectedRelationship(relation); setSelectedNode(null); }
  };

  const closeModal = () => { setShowEntityForm(false); setShowRelationshipForm(false); setShowImport(false); };

  return (
    <div className="flex h-[calc(100vh-150px)] min-h-[650px] flex-col overflow-hidden rounded-xl border bg-background">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b p-3">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary"><GitBranch className="size-4" /></div>
          <div><h1 className="text-sm font-semibold">Entity relationship graph</h1><p className="text-xs text-muted-foreground">{entities.length} entities · {relationships.length} relationships</p></div>
        </div>
        <div className="flex flex-wrap items-center gap-1.5">
          <Button size="sm" variant="outline" onClick={() => setShowImport(true)}><Upload /> Import</Button>
          <Button size="sm" variant="outline" onClick={exportGraph}><Download /> Export</Button>
          <Button size="sm" variant="outline" onClick={runLayout} disabled={busy}><AlignHorizontalDistributeCenter /> Auto layout</Button>
          <Button size="sm" variant="outline" onClick={saveLayout} disabled={busy}><Save /> Save layout</Button>
          <Button size="sm" onClick={() => { setEditingEntity(false); setShowEntityForm(true); }}><Plus /> Add entity</Button>
        </div>
      </div>

      <div className="flex min-h-0 flex-1">
        <aside className="hidden w-64 shrink-0 flex-col gap-3 border-r p-3 md:flex">
          <div className="relative"><Search className="absolute top-2.5 left-2.5 size-4 text-muted-foreground" /><Input className="pl-8" placeholder="Search entities..." value={search} onChange={(e) => setSearch(e.target.value)} /></div>
          <Field label="Entity type">
            <select className="h-9 rounded-md border bg-background px-2 text-sm" value={typeFilter} onChange={(e) => setTypeFilter(e.target.value)}>
              <option value="all">All entity types</option>{ENTITY_TYPES.map((type) => <option key={type} value={type}>{type.replace("_", " ")}</option>)}
            </select>
          </Field>
          <div className="flex items-center justify-between"><p className="text-xs font-semibold">Entities</p><Badge variant="secondary">{visibleNodes.length}</Badge></div>
          <div className="min-h-0 flex-1 space-y-1 overflow-y-auto">
            {visibleNodes.map((node) => <button key={node.id} onClick={() => { setSelectedNode(node.data.entity); setSelectedRelationship(null); }} className={`flex w-full items-center gap-2 rounded-lg border border-transparent p-2 text-left text-xs hover:bg-muted ${selectedNode?._id === node.id ? "border-primary bg-muted" : ""}`}>
              <span className="size-2 shrink-0 rounded-full" style={{ background: entityColor(node.data.entity.type) }} /><span className="min-w-0 flex-1 truncate">{node.data.label}</span><span className="text-[10px] text-muted-foreground">{node.data.entity.type.slice(0, 3)}</span>
            </button>)}
            {visibleNodes.length === 0 && <p className="py-6 text-center text-xs text-muted-foreground">No matching entities.</p>}
          </div>
          <div className="border-t pt-3"><p className="mb-2 text-xs font-semibold">Graph legend</p><div className="grid grid-cols-2 gap-2">{ENTITY_TYPES.slice(0, 10).map((type) => <div key={type} className="flex items-center gap-1.5 text-[10px] text-muted-foreground"><span className="size-2 rounded-full" style={{ background: entityColor(type) }} />{type.replace("_", " ")}</div>)}</div></div>
        </aside>

        <main className="relative min-w-0 flex-1">
          <div className="absolute top-3 left-3 z-10 flex gap-1.5">
            <Button size="icon-sm" variant="outline" title="Fit graph" onClick={() => fitView({ padding: 0.2, duration: 300 })}><Focus /></Button>
            <Button size="icon-sm" variant="outline" title="Refresh graph" onClick={refresh}><RefreshCw /></Button>
            {selectedNode && <Button size="sm" variant="outline" onClick={expandEntity}><Expand /> Expand connections</Button>}
          </div>
          <ReactFlow nodes={visibleNodes} edges={visibleEdges} nodeTypes={nodeTypes} onNodesChange={onNodesChange} onEdgesChange={onEdgesChange} onConnect={onConnect} onNodeClick={onNodeClick} onEdgeClick={onEdgeClick} fitView minZoom={0.1} maxZoom={2} deleteKeyCode={null} proOptions={{ hideAttribution: true }}>
            <Background variant={BackgroundVariant.Dots} gap={20} size={1} />
            <Controls />
            <MiniMap pannable zoomable nodeColor={(node) => entityColor((node.data as { entity: GraphEntity }).entity.type)} />
          </ReactFlow>
          {nodes.length === 0 && <div className="pointer-events-none absolute inset-0 flex items-center justify-center"><div className="max-w-sm rounded-xl border bg-card p-6 text-center shadow-lg"><div className="mx-auto mb-3 flex size-12 items-center justify-center rounded-xl bg-primary/10 text-primary"><GitBranch /></div><h2 className="font-semibold">Start mapping your investigation</h2><p className="mt-1 text-sm text-muted-foreground">Add entities, then connect them by dragging from one node handle to another.</p><Button className="pointer-events-auto mt-4" onClick={() => setShowEntityForm(true)}><Plus /> Add first entity</Button></div></div>}
        </main>

        <aside className="hidden w-72 shrink-0 overflow-y-auto border-l p-4 xl:block">
          {selectedNode ? (
            <div className="space-y-4">
              <div className="flex items-start justify-between"><div><Badge variant="outline">{selectedNode.type.replace("_", " ")}</Badge><h2 className="mt-2 break-words text-base font-semibold">{selectedNode.name}</h2></div><Button size="icon-sm" variant="ghost" onClick={() => setSelectedNode(null)}><X /></Button></div>
              <p className="text-xs leading-5 text-muted-foreground">{selectedNode.description || "No description provided."}</p>
              <div className="space-y-2 text-xs"><p className="font-semibold">Attributes</p>{Object.entries(selectedNode.attributes).map(([key, value]) => <div key={key} className="flex justify-between gap-2 border-b py-1"><span className="text-muted-foreground">{key}</span><span className="max-w-36 break-all text-right">{String(value)}</span></div>)}</div>
              <div><p className="mb-2 text-xs font-semibold">Tags</p><div className="flex flex-wrap gap-1">{selectedNode.tags.map((tag) => <Badge key={tag} variant="secondary">{tag}</Badge>)}</div></div>
              <div className="grid gap-2"><Button size="sm" variant="outline" onClick={() => { setEditingEntity(true); setEntityForm({ name: selectedNode.name, type: selectedNode.type, description: selectedNode.description, tags: selectedNode.tags.join(", ") }); setShowEntityForm(true); }}><GitBranch /> Edit entity</Button><Button size="sm" variant="outline" onClick={expandEntity}><Expand /> Show direct connections</Button><Button size="sm" variant="destructive" onClick={removeSelectedEntity}><Trash2 /> {caseId ? "Remove from case" : "Delete entity"}</Button></div>
              <div><p className="mb-2 text-xs font-semibold">Connected relationships</p>{relationships.filter((r) => r.sourceEntityId === selectedNode._id || r.targetEntityId === selectedNode._id).map((r) => <button key={r._id} onClick={() => setSelectedRelationship(r)} className="mb-1 w-full rounded-lg border p-2 text-left text-xs hover:bg-muted">{r.label || r.type}<p className="mt-1 text-muted-foreground">{r.confidence == null ? "Confidence not assessed" : `${r.confidence}% confidence`}</p></button>)}</div>
            </div>
          ) : selectedRelationship ? (
            <div className="space-y-3"><Badge variant="outline">Relationship</Badge><h2 className="text-base font-semibold">{selectedRelationship.label || selectedRelationship.type}</h2><p className="text-xs text-muted-foreground">{selectedRelationship.description || "No relationship description."}</p><p className="text-xs">Confidence: {selectedRelationship.confidence == null ? "Not assessed" : `${selectedRelationship.confidence}%`}</p><p className="text-xs">Evidence references: {selectedRelationship.evidenceIds.length}</p><Button size="sm" variant="destructive" onClick={async () => { const r = await deleteRelationship(selectedRelationship._id); if (r.success) { toast.success(r.message); setSelectedRelationship(null); refresh(); } else toast.error(r.message); }}><Trash2 /> Delete relationship</Button></div>
          ) : <div className="py-10 text-center"><Filter className="mx-auto size-6 text-muted-foreground" /><p className="mt-2 text-sm font-medium">Graph inspector</p><p className="mt-1 text-xs text-muted-foreground">Select a node or relationship to inspect its details.</p></div>}
        </aside>
      </div>

      {(showEntityForm || showRelationshipForm || showImport) && <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) closeModal(); }}>
        <div className="w-full max-w-lg space-y-4 rounded-xl border bg-background p-5 shadow-2xl">
          <div className="flex items-center justify-between"><h2 className="font-semibold">{showEntityForm ? (editingEntity ? "Edit entity" : "Create entity") : showRelationshipForm ? "Create relationship" : "Import graph data"}</h2><Button size="icon-sm" variant="ghost" onClick={closeModal}><X /></Button></div>
          {showEntityForm && <form className="space-y-3" onSubmit={addNewEntity}>
            <Field label="Entity name"><Input required maxLength={200} value={entityForm.name} onChange={(e) => setEntityForm({ ...entityForm, name: e.target.value })} placeholder="e.g. example.com" /></Field>
            <Field label="Entity type"><select className="h-9 rounded-md border bg-background px-2 text-sm" value={entityForm.type} onChange={(e) => setEntityForm({ ...entityForm, type: e.target.value as EntityType })}>{ENTITY_TYPES.map((type) => <option key={type} value={type}>{type.replace("_", " ")}</option>)}</select></Field>
            <Field label="Description"><Textarea value={entityForm.description} onChange={(e) => setEntityForm({ ...entityForm, description: e.target.value })} maxLength={5000} /></Field>
            <Field label="Tags (comma separated)"><Input value={entityForm.tags} onChange={(e) => setEntityForm({ ...entityForm, tags: e.target.value })} placeholder="domain, target, verified" /></Field>
            <Button className="w-full" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Plus />} {editingEntity ? "Save changes" : "Create entity"}</Button>
          </form>}
          {showRelationshipForm && <form className="space-y-3" onSubmit={createEdge}>
            <Field label="Relationship type"><select className="h-9 w-full rounded-md border bg-background px-2 text-sm" value={relationshipForm.type} onChange={(e) => setRelationshipForm({ ...relationshipForm, type: e.target.value as RelationshipType })}>{RELATIONSHIP_TYPES.map((type) => <option key={type} value={type}>{type}</option>)}</select></Field>
            <Field label="Display label"><Input value={relationshipForm.label} onChange={(e) => setRelationshipForm({ ...relationshipForm, label: e.target.value })} placeholder={relationshipForm.type} /></Field>
            <Field label="Description / basis for link"><Textarea value={relationshipForm.description} onChange={(e) => setRelationshipForm({ ...relationshipForm, description: e.target.value })} /></Field>
            <Field label="Confidence (0–100)"><Input type="number" min="0" max="100" value={relationshipForm.confidence} onChange={(e) => setRelationshipForm({ ...relationshipForm, confidence: e.target.value })} /></Field>
            <Field label="Evidence IDs (comma separated, optional)"><Input value={relationshipForm.evidenceIds} onChange={(e) => setRelationshipForm({ ...relationshipForm, evidenceIds: e.target.value })} placeholder="Paste evidence record IDs" /></Field>
            <p className="text-xs text-muted-foreground">A confidence score is an analyst assessment, not proof. Evidence IDs are validated against evidence records you own.</p>
            <Button className="w-full" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Link2 />} Create relationship</Button>
          </form>}
          {showImport && <form className="space-y-3" onSubmit={importGraph}>
            <p className="text-xs text-muted-foreground">Import JSON with an entities array and optional relationships array. Relationship sourceIndex and targetIndex refer to positions in entities.</p>
            <Field label="Graph JSON"><Textarea required rows={12} value={importText} onChange={(e) => setImportText(e.target.value)} placeholder={'{"entities":[{"name":"example.com","type":"domain"}],"relationships":[]}'}/></Field>
            <Button className="w-full" disabled={busy}>{busy ? <LoaderCircle className="animate-spin" /> : <Upload />} Import graph</Button>
          </form>}
        </div>
      </div>}
    </div>
  );
}
