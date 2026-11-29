
"use client";

import Link from "next/link";
import { useQuery } from "@tanstack/react-query";

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

import { Button } from "../ui/button";
import { Eye } from "lucide-react";
import { Badge } from "../ui/badge";
import { Card, CardContent } from "../ui/card";

import { getUserCases } from "@/lib/server/cases.server";
import DeleteCaseAlert from "../alerts/DeleteCaseAlert";

export interface CaseItem {
  _id: string;
  title: string;
  status: "open" | "in_progress" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  tags: string[];
  purpose: string;
  description: string;
  creatorId: string;
  createdAt: Date | string;
  updatedAt: Date | string;
}

type Props = {
  cases: CaseItem[];
};

const priorityStyles = {
  low: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  medium: "bg-yellow-100 text-yellow-700 hover:bg-yellow-100",
  high: "bg-orange-100 text-orange-700 hover:bg-orange-100",
  critical: "bg-red-100 text-red-700 hover:bg-red-100",
};

const statusStyles = {
  open: "bg-blue-100 text-blue-700 hover:bg-blue-100",
  in_progress: "bg-yellow-100 text-yellow-700 hover:bg-yellow-100",
  closed: "bg-green-100 text-green-700 hover:bg-green-100",
};

async function fetchCases(): Promise<CaseItem[]> {
  const response = await getUserCases();

  if (!response.success) {
    throw new Error(response.message || "Failed to fetch cases.");
  }

  return response.data as CaseItem[];
}

function CaseTable({ cases: initialCases }: Props) {
  const {
    data: cases = [],
    isLoading,
    isError,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ["user-cases"],
    queryFn: fetchCases,
    initialData: initialCases,
    staleTime: 30 * 1000,
  });

  // Loading State
  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex min-h-40 items-center justify-center">
          <p className="text-sm text-muted-foreground">
            Loading cases...
          </p>
        </CardContent>
      </Card>
    );
  }

  // Error State
  if (isError) {
    return (
      <Card>
        <CardContent className="flex min-h-40 flex-col items-center justify-center gap-3">
          <p className="text-sm text-destructive">
            {error instanceof Error
              ? error.message
              : "Something went wrong while fetching cases."}
          </p>

          <Button
            variant="outline"
            size="sm"
            onClick={() => refetch()}
          >
            Try Again
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            {cases.length} {cases.length === 1 ? "case" : "cases"} found
          </p>

          {isFetching && (
            <p className="text-xs text-muted-foreground">
              Updating...
            </p>
          )}
        </div>

        <Table>
          <TableHeader>
            <TableRow>
              <TableHead className="w-20">Serial No.</TableHead>
              <TableHead>Case Number</TableHead>
              <TableHead>Case Type</TableHead>
              <TableHead>Priority</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Purpose</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {cases.length > 0 ? (
              cases.map((caseItem, index) => (
                <TableRow key={caseItem._id}>
                  <TableCell className="font-medium">
                    {index + 1}
                  </TableCell>

                  <TableCell className="font-medium">
                    {caseItem._id}
                  </TableCell>

                  <TableCell>
                    {caseItem.tags?.[0] ?? "General"}
                  </TableCell>

                  <TableCell>
                    <Badge className={priorityStyles[caseItem.priority]}>
                      {caseItem.priority.toUpperCase()}
                    </Badge>
                  </TableCell>

                  <TableCell>
                    <Badge className={statusStyles[caseItem.status]}>
                      {caseItem.status.replace("_", " ").toUpperCase()}
                    </Badge>
                  </TableCell>

                  <TableCell className="max-w-[200px] truncate">
                    {caseItem.purpose}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-0.5">
                      <Button
                        variant="outline"
                        size="sm"
                        
                      >
                        <Link
                          href={`/dashboard/cases/${caseItem._id}`}
                          className="flex items-center gap-1"
                        >
                          <Eye className="size-4" />
                          View
                        </Link>
                      </Button>

                      <DeleteCaseAlert caseId={caseItem._id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="h-32 text-center text-muted-foreground"
                >
                  No cases found. Create your first investigation case.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default CaseTable;
