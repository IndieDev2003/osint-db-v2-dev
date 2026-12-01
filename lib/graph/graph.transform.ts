import type { GraphEntity, GraphRelationship, EntityFlowNode, RelationshipFlowEdge } from "./graph.types";

const NODE_COLORS: Record<string, string> = {
  person: "#3b82f6",
  organization: "#8b5cf6",
  company: "#8b5cf6",
  email: "#06b6d4",
  phone: "#06b6d4",
  domain: "#10b981",
  ip_address: "#f59e0b",
  url: "#10b981",
  username: "#ec4899",
  social_account: "#ec4899",
  location: "#f97316",
  file: "#64748b",
  device: "#64748b",
  other: "#94a3b8",
};

export function entityColor(type: string) {
  return NODE_COLORS[type] ?? NODE_COLORS.other;
}

export function toFlowGraph(entities: GraphEntity[], relationships: GraphRelationship[]) {
  const nodes: EntityFlowNode[] = entities.map((entity, index) => ({
    id: entity._id,
    type: "entity",
    position: {
      x: (index % 4) * 260,
      y: Math.floor(index / 4) * 170,
    },
    data: { label: entity.name, entity },
  }));

  const edges: RelationshipFlowEdge[] = relationships
    .filter((relationship) =>
      entities.some((entity) => entity._id === relationship.sourceEntityId) &&
      entities.some((entity) => entity._id === relationship.targetEntityId),
    )
    .map((relationship) => ({
      id: relationship._id,
      source: relationship.sourceEntityId,
      target: relationship.targetEntityId,
      type: "smoothstep",
      label: relationship.label || relationship.type,
      animated: false,
      data: { relationship },
    }));

  return { nodes, edges };
}
