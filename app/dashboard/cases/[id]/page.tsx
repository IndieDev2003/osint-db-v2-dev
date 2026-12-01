import { notFound } from "next/navigation";
import AddEvidenceDrawer from "@/components/drawers/AddEvidenceDrawer";
import AddPersonDrawer from "@/components/drawers/AddPersonDrawer";
import EvidenceTable from "@/components/tables/EvidenceTable";
import PersonTable from "@/components/tables/PersonTable";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getCaseById } from "@/lib/server/cases.server";
import EntityMap from "@/components/entity/EntityMap";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function CaseByIdPage({ params }: Props) {
  const { id } = await params;
  if (!id) return notFound();

  const caseById = await getCaseById(id);
  if (!caseById) return <p>Case Not Found</p>;
  if (!caseById?.success) {
    return (
      <>
        <p>Fetching Case Failed</p>
        <p>{caseById.message}</p>
      </>
    );
  }

  const caseData = caseById.data;

  if (!caseData) return null;

  return (
    <Card className="min-h-screen">
      <CardHeader>
        <CardTitle>{caseData?.title}</CardTitle>
        <CardDescription>{caseData?.description}</CardDescription>
        <CardAction>
          <AddPersonDrawer caseId={id.toString()} />
          <AddEvidenceDrawer caseId={id} />
        </CardAction>
      </CardHeader>
      <CardContent>
        <PersonTable caseId={id.toString()} />
        <EvidenceTable caseId={id.toString()} />
        <EntityMap/>
      </CardContent>
    </Card>
  );
}

export default CaseByIdPage;
