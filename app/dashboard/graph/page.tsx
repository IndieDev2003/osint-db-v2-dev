import { getGraphData } from "@/lib/server/graph.server";
import EntityGraph from "./_components/EntityGraph";
import { ReactFlowProvider } from "@xyflow/react";

export const metadata = { title: "Entity Graph | OSINT Engine" };

export default async function EntityGraphPage() {
  const graph = await getGraphData({ limit: 500 });
  return (
    <div className="space-y-3">
      {!graph.success && <p className="rounded-lg border border-destructive/30 p-3 text-sm text-destructive">{graph.message}</p>}
      <ReactFlowProvider>
        <EntityGraph initialEntities={graph.entities} initialRelationships={graph.relationships} />
      </ReactFlowProvider>
    </div>
  );
}
