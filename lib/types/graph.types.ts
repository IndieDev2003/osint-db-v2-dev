
import type { Node, Edge } from "@xyflow/react";

export interface CaseData {
    _id: string;
    title: string;
    status: "open" | "in_progress" | "closed";
    priority: "low" | "medium" | "high" | "critical";
    tags: string[];
    purpose?: string;
    description?: string;
    creatorId: string;
    createdAt: string;
    updatedAt: string;
}

export interface PersonData {
    _id: string;
    caseId: string;
    name: string;
    role: string;
    status: "active" | "inactive" | "unknown";
    description?: string;
    tags: string[];
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface EvidenceData {
    _id: string;
    caseId: string;
    personId?: string | null;
    personIds?: string[];
    title: string;
    description?: string;
    type: "document" | "image" | "video" | "url" | "other";
    source?: string;
    sourceUrl?: string;
    fileUrl?: string | null;
    fileHash?: string | null;
    mimeType?: string | null;
    fileSize?: number | null;
    attachment?: {
        key: string;
        fileName: string;
        contentType: string;
        size: number;
    } | null;
    status: "verified" | "unverified" | "under_review";
    tags: string[];
    createdBy: string;
    createdAt: string;
    updatedAt: string;
}

export interface CaseGraphResponse {
    case: CaseData;
    persons: PersonData[];
    evidences: EvidenceData[];
}

export interface CaseNodeData extends Record<string, unknown> {
    case: CaseData;
}

export interface PersonNodeData extends Record<string, unknown> {
    person: PersonData;
}

export interface EvidenceNodeData extends Record<string, unknown> {
    evidence: EvidenceData;
    ownership: "universal" | "personal" | "unresolved";
    associatedPersonIds: string[];
    hasInvalidPersonReferences: boolean;
}

export type CaseFlowNode = Node<CaseNodeData, "caseNode">;
export type PersonFlowNode = Node<PersonNodeData, "personNode">;
export type EvidenceFlowNode = Node<EvidenceNodeData, "evidenceNode">;

export type InvestigationNode =
    | CaseFlowNode
    | PersonFlowNode
    | EvidenceFlowNode;

export type InvestigationEdge = Edge;
