import { CaseData, EvidenceData, InvestigationEdge, InvestigationNode, PersonData } from "../types/graph.types";



export function buildInvestigationGraph(
    caseData: CaseData,
    allPersons: PersonData[],
    allEvidence: EvidenceData[]
) {
    const caseId = String(caseData._id);

    const persons = allPersons.filter(
        (person) => String(person.caseId) === caseId
    );

    const evidences = allEvidence.filter(
        (evidence) => String(evidence.caseId) === caseId
    );

    const nodes: InvestigationNode[] = [];
    const edges: InvestigationEdge[] = [];

    const personMap = new Map(
        persons.map((person) => [String(person._id), person])
    );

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
            label: "Associated with",
        });
    }

    // Evidence nodes and relationships
    for (const evidence of evidences) {
        const evidenceId = String(evidence._id);
        const evidenceNodeId = `evidence-${evidenceId}`;

        // Combine primary and additional person associations
        const associatedIds = [
            ...(evidence.personId ? [String(evidence.personId)] : []),
            ...(evidence.personIds ?? []).map(String),
        ];

        // Remove duplicate person IDs
        const uniqueIds = [...new Set(associatedIds)];

        const validIds = uniqueIds.filter(
            (id) => personMap.has(id)
        );

        const hasInvalidReferences =
            validIds.length !== uniqueIds.length;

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
                label: "Universal evidence",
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

        // One evidence node can connect to multiple persons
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
            totalEvidence: evidences.length,
            universalEvidence: evidences.filter(
                (e) =>
                    !e.personId &&
                    !(e.personIds?.length)
            ).length,
            personalEvidence: evidences.filter(
                (e) => Boolean(
                    e.personId || e.personIds?.length
                )
            ).length,
            totalNodes: nodes.length,
            totalEdges: edges.length,
        },
    };
}
