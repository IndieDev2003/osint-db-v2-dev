import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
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
          <Link href={`/dashboard/cases/${id}/graph`}><Button variant="outline">Entity Graph</Button></Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <PersonTable caseId={id.toString()} />
        <EvidenceTable caseId={id.toString()} />
      </CardContent>
    </Card>
  );
}

export default CaseByIdPage;
