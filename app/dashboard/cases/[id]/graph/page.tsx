import { notFound } from "next/navigation";
import { ReactFlowProvider } from "@xyflow/react";
import { getCaseById } from "@/lib/server/cases.server";
import { getGraphData } from "@/lib/server/graph.server";
import EntityGraph from "@/app/dashboard/graph/_components/EntityGraph";

type Props = { params: Promise<{ id: string }> };

export const metadata = { title: "Case Entity Graph | OSINT Engine" };

export default async function CaseEntityGraphPage({ params }: Props) {
  const { id } = await params;
  const caseResult = await getCaseById(id);
  if (!caseResult.success || !caseResult.data) notFound();
  const graph = await getGraphData({ caseId: id, limit: 500 });
  return (
    <div className="space-y-3">
      <div><p className="text-xs text-muted-foreground">Case investigation</p><h1 className="text-xl font-semibold">{caseResult.data.title} · Entity graph</h1></div>
      <ReactFlowProvider>
        <EntityGraph caseId={id} initialEntities={graph.entities} initialRelationships={graph.relationships} />
      </ReactFlowProvider>
    </div>
  );
}
