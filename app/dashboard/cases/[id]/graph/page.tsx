import { ArrowLeft, Network } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import GraphPageClient from "@/components/graph/GraphPageClient";
import { Button } from "@/components/ui/button";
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
  params: Promise<{ id: string }>;
};

export default async function CaseGraphPage({ params }: Props) {
  const { id } = await params;
  if (!id) return notFound();

  const caseRes = await getCaseById(id);
  if (!caseRes.success || !caseRes.data) {
    return notFound();
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="size-5" />
          Investigation Relationship Graph — {caseRes.data.title}
        </CardTitle>
        <CardDescription>
          Interactive ELK.js + React Flow visualization of case persons,
          entities, explicit relationships, and evidence links.
        </CardDescription>
        <CardAction>
          <Link href={`/dashboard/cases/${id}`}>
            <Button variant="outline" size="sm">
              <ArrowLeft className="mr-1.5 size-4" />
              Back to Case
            </Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <GraphPageClient caseId={id} />
      </CardContent>
    </Card>
  );
}
