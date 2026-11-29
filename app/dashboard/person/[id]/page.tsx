
import {
  UserRound,
  BriefcaseBusiness,
  ShieldCheck,
  FileText,
  Tags,
  Fingerprint,
  FolderKanban,
  CircleDot,
} from "lucide-react";

import EvidenceTable from "@/components/tables/EvidenceTable";

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import { getPersonWithId } from "@/lib/server/persons.server";

import PersonCaseInfo from "../_components/PersonCaseInfo";
import AddEvidenceDrawer from "@/components/drawers/AddEvidenceDrawer";

import { notFound } from "next/navigation";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

type Person = {
  _id: string;
  name: string;
  role?: string;
  status?: "active" | "inactive" | "unknown";
  description?: string;
  caseId: string;
  tags?: string[];
};

async function SinglePersonPage({ params }: Props) {
  const { id } = await params;

  if (!id) {
    notFound();
  }

  const result = await getPersonWithId(id);

  if (!result.success || !result.person) {
    notFound();
  }

  const person = result.person as Person;

  const caseId = person.caseId;
  const personId = person._id;

  const status = person.status ?? "unknown";

  const statusStyles = {
    active: "bg-green-500/10 text-green-600 border-green-500/20",
    inactive: "bg-muted text-muted-foreground border-border",
    unknown: "bg-yellow-500/10 text-yellow-600 border-yellow-500/20",
  };

  const statusLabels = {
    active: "Active",
    inactive: "Inactive",
    unknown: "Unknown",
  };

  return (
    <div className="space-y-6">
      {/* Person Profile */}
      <Card className="overflow-hidden">
        <CardHeader className="gap-4">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <div className="flex size-14 shrink-0 items-center justify-center rounded-xl border bg-muted/50">
                <UserRound className="size-7 text-muted-foreground" />
              </div>

              <div className="min-w-0 space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <CardTitle className="text-xl sm:text-2xl">
                    {person.name}
                  </CardTitle>

                  <Badge
                    variant="outline"
                    className={statusStyles[status]}
                  >
                    <CircleDot className="mr-1 size-3" />
                    {statusLabels[status]}
                  </Badge>
                </div>

                <CardDescription className="max-w-2xl leading-relaxed">
                  {person.description ||
                    "No description has been added to this person profile yet."}
                </CardDescription>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <Badge variant="secondary">
                    <BriefcaseBusiness className="mr-1 size-3" />
                    {person.role || "Unknown role"}
                  </Badge>

                  <Badge variant="outline">
                    <Fingerprint className="mr-1 size-3" />
                    Person Profile
                  </Badge>
                </div>
              </div>
            </div>

            <CardAction className="flex w-full flex-wrap items-center gap-2 sm:w-auto">
              <AddEvidenceDrawer
                caseId={caseId}
                personId={personId}
              />

              <PersonCaseInfo caseId={caseId} />
            </CardAction>
          </div>
        </CardHeader>

        <Separator />

        <CardContent className="space-y-5 pt-5">
          {/* Profile Metadata */}
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background border">
                <Fingerprint className="size-4 text-muted-foreground" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Person ID
                </p>
                <p className="truncate text-sm font-medium">
                  {personId}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-lg border bg-muted/20 p-3">
              <div className="flex size-9 shrink-0 items-center justify-center rounded-md bg-background border">
                <FolderKanban className="size-4 text-muted-foreground" />
              </div>

              <div className="min-w-0">
                <p className="text-xs text-muted-foreground">
                  Associated Case
                </p>
                <p className="truncate text-sm font-medium">
                  {caseId}
                </p>
              </div>
            </div>
          </div>

          {/* Tags */}
          <div className="space-y-3">
            <div className="flex items-center gap-2">
              <Tags className="size-4 text-muted-foreground" />

              <h3 className="text-sm font-semibold">
                Classification Tags
              </h3>

              <Badge variant="secondary">
                {person.tags?.length ?? 0}
              </Badge>
            </div>

            {person.tags && person.tags.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {person.tags.map((tag, index) => (
                  <Badge
                    key={`${tag}-${index}`}
                    variant="outline"
                    className="rounded-md px-2.5 py-1"
                  >
                    {tag}
                  </Badge>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">
                No classification tags have been added.
              </p>
            )}
          </div>
        </CardContent>

        <CardFooter className="border-t bg-muted/20 py-3">
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <ShieldCheck className="size-3.5" />
            Person profile and associated investigation information
          </div>
        </CardFooter>
      </Card>

      {/* Evidence Section */}
      <Card>
        <CardHeader>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <div className="flex size-9 items-center justify-center rounded-lg border bg-muted/40">
                  <FileText className="size-4 text-muted-foreground" />
                </div>

                <CardTitle className="text-lg">
                  Associated Evidence
                </CardTitle>
              </div>

              <CardDescription>
                Documents, media, URLs, and other evidence linked to this person.
              </CardDescription>
            </div>

            <Badge variant="outline">
              Investigation Evidence
            </Badge>
          </div>
        </CardHeader>

        <CardContent>
          <EvidenceTable
            caseId={caseId}
            personId={personId}
          />
        </CardContent>
      </Card>
    </div>
  );
}

export default SinglePersonPage;
