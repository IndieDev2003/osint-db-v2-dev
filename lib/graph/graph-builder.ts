import type {
  CaseData,
  EntityGraphData,
  EvidenceData,
  InvestigationEdge,
  InvestigationNode,
  PersonData,
  RelationshipGraphData,
} from "../types/graph.types";

export function buildInvestigationGraph(
  caseData: CaseData,
  allPersons: PersonData[],
  allEvidence: EvidenceData[],
  allEntities: EntityGraphData[] = [],
  allRelationships: RelationshipGraphData[] = [],
) {
  const caseId = String(caseData._id);

  const persons = allPersons.filter(
    (person) => String(person.caseId) === caseId,
  );

  const evidences = allEvidence.filter(
    (evidence) => String(evidence.caseId) === caseId,
  );

  const entities = allEntities.filter(
    (entity) => entity.caseIds.length === 0 || entity.caseIds.includes(caseId),
  );

  const nodes: InvestigationNode[] = [];
  const edges: InvestigationEdge[] = [];

  const personMap = new Map(
    persons.map((person) => [String(person._id), person]),
  );
  const entityIdsSet = new Set(entities.map((e) => String(e._id)));

  // Root case node
  const caseNodeId = `case-${caseId}`;

  nodes.push({
    id: caseNodeId,
    type: "caseNode",
    position: { x: 0, y: 0 },
    data: {
      case: caseData,
    },
  });

  // Person nodes and case relationships
  for (const person of persons) {
    const personId = String(person._id);
    const personNodeId = `person-${personId}`;

    nodes.push({
      id: personNodeId,
      type: "personNode",
      position: { x: 0, y: 0 },
      data: {
        person,
      },
    });

    edges.push({
      id: `edge-case-person-${personId}`,
      source: caseNodeId,
      target: personNodeId,
      type: "smoothstep",
      label: "Associated person",
    });
  }

  // Entity nodes (linked explicitly to case; entities are NOT linked to each other unless an explicit relationship exists)
  for (const entity of entities) {
    const entityId = String(entity._id);
    const entityNodeId = `entity-${entityId}`;

    nodes.push({
      id: entityNodeId,
      type: "entityNode",
      position: { x: 0, y: 0 },
      data: {
        entity,
      },
    });

    edges.push({
      id: `edge-case-entity-${entityId}`,
      source: caseNodeId,
      target: entityNodeId,
      type: "smoothstep",
      label: "Case entity",
    });
  }

  // Explicit entity-to-entity relationships distinguished by origin
  for (const rel of allRelationships) {
    if (
      !entityIdsSet.has(String(rel.sourceEntityId)) ||
      !entityIdsSet.has(String(rel.targetEntityId))
    ) {
      continue;
    }

    const originBadge =
      rel.origin === "ai_suggested"
        ? " (AI suggested)"
        : rel.origin === "observed"
          ? " (Observed)"
          : "";

    edges.push({
      id: `edge-rel-${rel._id}`,
      source: `entity-${rel.sourceEntityId}`,
      target: `entity-${rel.targetEntityId}`,
      type: "smoothstep",
      animated: rel.origin === "ai_suggested",
      label: `${rel.label}${originBadge}`,
      style:
        rel.origin === "ai_suggested"
          ? { strokeDasharray: "6 4", strokeWidth: 1.8 }
          : rel.origin === "analyst_confirmed"
            ? { strokeWidth: 2.2 }
            : { strokeWidth: 1.5 },
    });
  }

  // Evidence nodes and relationships
  for (const evidence of evidences) {
    const evidenceId = String(evidence._id);
    const evidenceNodeId = `evidence-${evidenceId}`;

    const associatedIds = [
      ...(evidence.personId ? [String(evidence.personId)] : []),
      ...(evidence.personIds ?? []).map(String),
    ];

    const uniqueIds = [...new Set(associatedIds)];
    const validIds = uniqueIds.filter((id) => personMap.has(id));
    const hasInvalidReferences = validIds.length !== uniqueIds.length;

    let ownership: "universal" | "personal" | "unresolved";
    if (uniqueIds.length === 0) {
      ownership = "universal";
    } else if (validIds.length > 0) {
      ownership = "personal";
    } else {
      ownership = "unresolved";
    }

    nodes.push({
      id: evidenceNodeId,
      type: "evidenceNode",
      position: { x: 0, y: 0 },
      data: {
        evidence,
        ownership,
        associatedPersonIds: validIds,
        hasInvalidPersonReferences: hasInvalidReferences,
      },
    });

    if (ownership === "universal") {
      edges.push({
        id: `edge-case-evidence-${evidenceId}`,
        source: caseNodeId,
        target: evidenceNodeId,
        type: "smoothstep",
        label: "Case evidence",
      });
      continue;
    }

    if (ownership === "unresolved") {
      edges.push({
        id: `edge-unresolved-${evidenceId}`,
        source: caseNodeId,
        target: evidenceNodeId,
        type: "smoothstep",
        label: "Unresolved association",
        style: { strokeDasharray: "5 5" },
      });
      continue;
    }

    for (const personId of validIds) {
      edges.push({
        id: `edge-person-${personId}-evidence-${evidenceId}`,
        source: `person-${personId}`,
        target: evidenceNodeId,
        type: "smoothstep",
        label: "Associated evidence",
      });
    }
  }

  return {
    nodes,
    edges,
    stats: {
      persons: persons.length,
      entities: entities.length,
      relationships: allRelationships.filter(
        (r) =>
          entityIdsSet.has(String(r.sourceEntityId)) &&
          entityIdsSet.has(String(r.targetEntityId)),
      ).length,
      totalEvidence: evidences.length,
      universalEvidence: evidences.filter(
        (e) => !e.personId && !e.personIds?.length,
      ).length,
      personalEvidence: evidences.filter((e) =>
        Boolean(e.personId || e.personIds?.length),
      ).length,
      totalNodes: nodes.length,
      totalEdges: edges.length,
    },
  };
}
