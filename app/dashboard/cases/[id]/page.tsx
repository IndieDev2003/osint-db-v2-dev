import { notFound } from "next/navigation";
import CaseReconHistory from "@/components/cases/CaseReconHistory";
import CaseTimeline from "@/components/cases/CaseTimeline";
import AddEvidenceDrawer from "@/components/drawers/AddEvidenceDrawer";
import AddPersonDrawer from "@/components/drawers/AddPersonDrawer";
import EntityMap from "@/components/entity/EntityMap";
import EvidenceTable from "@/components/tables/EvidenceTable";
import PersonTable from "@/components/tables/PersonTable";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCaseById } from "@/lib/server/cases.server";
import { getCaseGraph } from "@/lib/server/graph.server";
import { getCaseReconResults } from "@/lib/server/recon.server";
import { getCaseTimelineEvents } from "@/lib/server/timeline.server";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export const dynamic = "force-dynamic";

async function CaseByIdPage({ params }: Props) {
  const { id } = await params;
  if (!id) return notFound();

  const [caseById, graphRes, timelineRes, reconItems] = await Promise.all([
    getCaseById(id),
    getCaseGraph(id),
    getCaseTimelineEvents(id),
    getCaseReconResults(id),
  ]);

  if (!caseById?.success || !caseById.data) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Case Unavailable</CardTitle>
          <CardDescription>
            {caseById?.message || "Case not found."}
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  const caseData = caseById.data;

  const graphStats = graphRes?.data
    ? {
        persons: graphRes.data.persons.length,
        entities: graphRes.data.entities.length,
        evidences: graphRes.data.evidences.length,
        relationships: graphRes.data.relationships.length,
      }
    : undefined;

  return (
    <Card className="min-h-screen">
      <CardHeader>
        <div className="flex flex-wrap items-center gap-2 pb-1">
          <Badge variant="outline" className="capitalize">
            {caseData.status.replace("_", " ")}
          </Badge>
          <Badge
            variant={
              caseData.priority === "critical" || caseData.priority === "high"
                ? "destructive"
                : "secondary"
            }
            className="capitalize"
          >
            {caseData.priority} priority
          </Badge>
        </div>
        <CardTitle className="text-2xl">{caseData.title}</CardTitle>
        <CardDescription>
          {caseData.purpose || caseData.description}
        </CardDescription>
        <CardAction className="flex flex-wrap gap-2">
          <AddPersonDrawer caseId={id.toString()} />
          <AddEvidenceDrawer caseId={id} />
        </CardAction>
      </CardHeader>
      <CardContent className="space-y-6">
        <EntityMap caseId={id.toString()} stats={graphStats} />
        <PersonTable caseId={id.toString()} />
        <EvidenceTable caseId={id.toString()} />
        <CaseReconHistory items={reconItems} />
        <CaseTimeline caseId={id.toString()} events={timelineRes.events} />
      </CardContent>
    </Card>
  );
}

export default CaseByIdPage;
