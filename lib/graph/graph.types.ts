import type { Edge, Node } from "@xyflow/react";

export const ENTITY_TYPES = [
  "person", "organization", "company", "email", "phone", "domain",
  "ip_address", "url", "username", "social_account", "location",
  "file", "device", "other",
] as const;

export type EntityType = (typeof ENTITY_TYPES)[number];

export const RELATIONSHIP_TYPES = [
  "OWNS", "USES", "WORKS_FOR", "REGISTERED", "HOSTED_ON",
  "RESOLVES_TO", "CONNECTED_TO", "ASSOCIATED_WITH", "LOCATED_AT",
  "COMMUNICATED_WITH", "LINKED_TO", "CUSTOM",
] as const;

export type RelationshipType = (typeof RELATIONSHIP_TYPES)[number];

export interface GraphEntity {
  _id: string;
  name: string;
  type: EntityType;
  description: string;
  attributes: Record<string, unknown>;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface GraphRelationship {
  _id: string;
  sourceEntityId: string;
  targetEntityId: string;
  type: RelationshipType;
  label: string;
  description: string;
  confidence: number | null;
  evidenceIds: string[];
  caseId: string | null;
  createdBy: string;
  createdAt: string;
  updatedAt: string;
}

export interface EntityNodeData extends Record<string, unknown> {
  label: string;
  entity: GraphEntity;
  selected?: boolean;
}

export type EntityFlowNode = Node<EntityNodeData, "entity">;
export type RelationshipFlowEdge = Edge<{ relationship: GraphRelationship }, "smoothstep">;

export interface GraphPayload {
  nodes: EntityFlowNode[];
  edges: RelationshipFlowEdge[];
  entities: GraphEntity[];
  relationships: GraphRelationship[];
}
