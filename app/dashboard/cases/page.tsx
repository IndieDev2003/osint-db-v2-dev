
import AddCaseDrawer from "@/components/drawers/AddCaseDrawer";
import CaseTable from "@/components/tables/CaseTable";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";

import { getUserCases } from "@/lib/server/cases.server";

import { BriefcaseBusiness, Plus, User } from "lucide-react";
import Link from "next/link";

type Props = {};

async function CasesPage({ }: Props) {
  const formattedDate = new Date().toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });

  const casesbyUser = await getUserCases();

  const cases = casesbyUser?.data ?? [];
  const hasCases = cases.length > 0;

  return (
    <Card className="min-h-screen w-full">
      <CardHeader className="gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <BriefcaseBusiness className="size-5 text-muted-foreground" />
            <CardDescription>Investigation Workspace</CardDescription>
          </div>

          <CardTitle className="text-2xl font-bold tracking-tight">
            Case Management
          </CardTitle>

          <CardDescription className="max-w-2xl leading-6">
            Create, organize, and manage your investigations. Keep track of
            case information, associated evidence, and investigation progress
            from one place.
          </CardDescription>
        </div>

        <CardAction className="flex flex-wrap items-center gap-2">
          <Link href="/dashboard/profile">
            <Button variant="outline">
              <User className="mr-2 size-4" />
              Profile
            </Button>
          </Link>

          <AddCaseDrawer />
        </CardAction>
      </CardHeader>

      <CardContent className="space-y-6">
        {/* Page Information */}
        <div className="flex flex-col justify-between gap-3 rounded-lg border bg-muted/30 p-4 sm:flex-row sm:items-center">
          <div className="space-y-1">
            <p className="text-sm font-medium">Your Investigations</p>

            <p className="text-sm text-muted-foreground">
              {hasCases
                ? `${cases.length} ${cases.length === 1 ? "case" : "cases"} available in your workspace`
                : "Your investigation workspace is ready."}
            </p>
          </div>

          <div className="text-sm text-muted-foreground">
            Last viewed: {formattedDate}
          </div>
        </div>

        {/* Cases Table / Empty State */}
        {hasCases ? (
          <CaseTable cases={cases as any} />
        ) : (
          <Empty className="min-h-[400px] border border-dashed">
            <EmptyHeader>
              <EmptyMedia variant="icon">
                <BriefcaseBusiness />
              </EmptyMedia>

              <EmptyTitle>No investigations yet</EmptyTitle>

              <EmptyDescription>
                You haven't created any cases yet. Start your first
                investigation to organize evidence, manage associated people,
                and document your findings.
              </EmptyDescription>
            </EmptyHeader>

            <EmptyContent>
              <AddCaseDrawer />
            </EmptyContent>
          </Empty>
        )}
      </CardContent>
    </Card>
  );
}

export default CasesPage;
