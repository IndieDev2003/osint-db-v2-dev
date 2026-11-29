"use client";

import { useQuery } from "@tanstack/react-query";
import {
  Eye,
  RefreshCcw,
  FileText,
  Image as ImageIcon,
  Link as LinkIcon,
  Video,
  File,
} from "lucide-react";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

import { Button } from "../ui/button";

import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import { Badge } from "../ui/badge";
import {
  getEvidenceByPersonId,
  getEvidencebyCaseId,
} from "@/lib/server/evidences.server";
import Link from "next/link";
import DeleteEvidenceAlert from "../alerts/DeleteEvidenceAlert";

type Props = {
  caseId: string;
  personId?: string;
};

type Evidence = {
  _id: string;
  title: string;
  type: "document" | "image" | "video" | "url" | "other";
  source: string;
  status: "verified" | "unverified" | "under_review";
  createdAt: string;
};

function EvidenceTable({ caseId, personId }: Props) {
  const {
    data: evidences = [],
    isLoading,
    error,
    refetch,
    isRefetching,
  } = useQuery<Evidence[]>({
    queryKey: ["evidences", caseId, personId],

    queryFn: async () => {
      let result;
      if (!personId) {
        result = await getEvidencebyCaseId({ caseId });
      } else {
        result = await getEvidenceByPersonId({ personId });
      }
      return result.evidences as Evidence[] | any;
    },

    enabled: true,
  });

  const getEvidenceIcon = (type: Evidence["type"]) => {
    switch (type) {
      case "document":
        return <FileText className="size-4" />;
      case "image":
        return <ImageIcon className="size-4" />;
      case "video":
        return <Video className="size-4" />;
      case "url":
        return <LinkIcon className="size-4" />;
      default:
        return <File className="size-4" />;
    }
  };

  const getStatusVariant = (status: Evidence["status"]) => {
    switch (status) {
      case "verified":
        return "default" as const;
      case "under_review":
        return "secondary" as const;
      default:
        return "outline" as const;
    }
  };

  // if (!caseId || !personId) return null

  return (
    <Card>
      <CardHeader>
        <CardTitle>Evidences Associated with Person</CardTitle>

        <CardDescription>
          View and manage all evidence associated with this person.
        </CardDescription>

        <div className="flex justify-end">
          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCcw className={isRefetching ? "animate-spin" : ""} />
            Refresh
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <Table>
          <TableCaption>All evidence associated with this person.</TableCaption>

          <TableHeader>
            <TableRow>
              <TableHead>Serial No.</TableHead>
              <TableHead>Evidence ID</TableHead>
              <TableHead>Title</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Source</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Added On</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {isLoading && (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8">
                  Loading evidence...
                </TableCell>
              </TableRow>
            )}

            {!isLoading && error && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-destructive py-8"
                >
                  {error.message}
                </TableCell>
              </TableRow>
            )}

            {!isLoading && !error && evidences.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={8}
                  className="text-center text-muted-foreground py-8"
                >
                  No evidence associated with this person.
                </TableCell>
              </TableRow>
            )}

            {!isLoading &&
              !error &&
              evidences.map((evidence, index) => (
                <TableRow key={evidence._id}>
                  <TableCell>{index + 1}</TableCell>

                  <TableCell className="font-mono text-xs">
                    {evidence._id}
                  </TableCell>

                  <TableCell className="font-medium">
                    {evidence.title}
                  </TableCell>

                  <TableCell>
                    <div className="flex items-center gap-2">
                      {getEvidenceIcon(evidence.type)}
                      <span className="capitalize">{evidence.type}</span>
                    </div>
                  </TableCell>

                  <TableCell>{evidence.source || "N/A"}</TableCell>

                  <TableCell>
                    <Badge variant={getStatusVariant(evidence.status)}>
                      {evidence.status.replace("_", " ")}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    {new Date(evidence.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell className="text-right space-x-1">
                    <Link href={`/dashboard/evidence/${evidence._id}`}>

                      <Button variant={'outline'}>
                        <Eye className="size-4" />
                        View
                      </Button>
                    </Link>
                    <DeleteEvidenceAlert evidenceId={evidence._id} />

                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default EvidenceTable;
