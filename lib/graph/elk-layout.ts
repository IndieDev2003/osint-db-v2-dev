import { Position } from "@xyflow/react";
import ELK from "elkjs/lib/elk.bundled.js";
import type {
  InvestigationEdge,
  InvestigationNode,
} from "@/lib/types/graph.types";

const elk = new ELK();

const NODE_DIMENSIONS: Record<string, { width: number; height: number }> = {
  caseNode: { width: 320, height: 150 },
  personNode: { width: 260, height: 145 },
  entityNode: { width: 260, height: 130 },
  evidenceNode: { width: 250, height: 140 },
};

export type ElkDirection = "DOWN" | "RIGHT";

function fallbackGridLayout(
  nodes: InvestigationNode[],
  edges: InvestigationEdge[],
  direction: ElkDirection,
) {
  const layoutedNodes = nodes.map((node, idx) => {
    const col = idx % 4;
    const row = Math.floor(idx / 4);
    const x = direction === "DOWN" ? col * 320 : row * 340;
    const y = direction === "DOWN" ? row * 210 : col * 200;

    return {
      ...node,
      position: { x, y },
      sourcePosition: direction === "DOWN" ? Position.Bottom : Position.Right,
      targetPosition: direction === "DOWN" ? Position.Top : Position.Left,
    };
  });

  return { nodes: layoutedNodes, edges };
}

export async function layoutGraphWithElk(
  nodes: InvestigationNode[],
  edges: InvestigationEdge[],
  direction: ElkDirection = "DOWN",
): Promise<{ nodes: InvestigationNode[]; edges: InvestigationEdge[] }> {
  if (nodes.length === 0) {
    return { nodes: [], edges: [] };
  }

  const nodeIds = new Set(nodes.map((n) => n.id));
  const validEdges = edges.filter(
    (e) => nodeIds.has(e.source) && nodeIds.has(e.target),
  );

  try {
    const graph = {
      id: "root",
      layoutOptions: {
        "elk.algorithm": "layered",
        "elk.direction": direction,
        "elk.spacing.nodeNode": "64",
        "elk.layered.spacing.nodeNodeBetweenLayers": "96",
        "elk.edgeRouting": "ORTHOGONAL",
      },
      children: nodes.map((node) => {
        const dims = NODE_DIMENSIONS[node.type ?? "evidenceNode"] ?? {
          width: 250,
          height: 140,
        };
        return {
          id: node.id,
          width: dims.width,
          height: dims.height,
        };
      }),
      edges: validEdges.map((edge) => ({
        id: edge.id,
        sources: [edge.source],
        targets: [edge.target],
      })),
    };

    const laidOut = await elk.layout(graph);
    const posMap = new Map<string, { x: number; y: number }>();

    for (const child of laidOut.children ?? []) {
      posMap.set(child.id, {
        x: typeof child.x === "number" ? child.x : 0,
        y: typeof child.y === "number" ? child.y : 0,
      });
    }

    const layoutedNodes = nodes.map((node) => {
      const pos = posMap.get(node.id) ?? { x: 0, y: 0 };
      return {
        ...node,
        position: pos,
        sourcePosition: direction === "DOWN" ? Position.Bottom : Position.Right,
        targetPosition: direction === "DOWN" ? Position.Top : Position.Left,
      };
    });

    return {
      nodes: layoutedNodes,
      edges: validEdges,
    };
  } catch (error) {
    console.error("ELK layout fallback triggered:", error);
    return fallbackGridLayout(nodes, validEdges, direction);
  }
}
