
import dagre from "@dagrejs/dagre";
import { InvestigationEdge, InvestigationNode } from "../types/graph.types";


const NODE_DIMENSIONS = {
    caseNode: { width: 320, height: 150 },
    personNode: { width: 260, height: 145 },
    evidenceNode: { width: 250, height: 140 },
};

export function layoutInvestigationGraph(
    nodes: InvestigationNode[],
    edges: InvestigationEdge[]
) {
    const graph = new dagre.graphlib.Graph();

    graph.setDefaultEdgeLabel(() => ({}));

    graph.setGraph({
        rankdir: "TB",
        nodesep: 80,
        ranksep: 120,
        edgesep: 30,
        marginx: 40,
        marginy: 40,
        ranker: "network-simplex",
    });

    for (const node of nodes) {
        const dimensions =
            NODE_DIMENSIONS[
            node.type as keyof typeof NODE_DIMENSIONS
            ] ?? { width: 250, height: 140 };

        graph.setNode(node.id, dimensions);
    }

    for (const edge of edges) {
        graph.setEdge(edge.source, edge.target);
    }

    dagre.layout(graph);

    const layoutedNodes = nodes.map((node) => {
        const position = graph.node(node.id);

        const dimensions =
            NODE_DIMENSIONS[
            node.type as keyof typeof NODE_DIMENSIONS
            ] ?? { width: 250, height: 140 };

        return {
            ...node,
            position: {
                x: position.x - dimensions.width / 2,
                y: position.y - dimensions.height / 2,
            },
            sourcePosition: "bottom" as const,
            targetPosition: "top" as const,
        };
    });

    return {
        nodes: layoutedNodes,
        edges,
    };
}
