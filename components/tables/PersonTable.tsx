"use client";

import { useQuery } from "@tanstack/react-query";
import { Eye, RefreshCcw } from "lucide-react";
import Link from "next/link";
import { getPersonsByCaseId } from "@/lib/server/persons.server";
import DeletePersonAlert from "../alerts/DeletePersonAlert";
import { Button } from "../ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardHeader,
  CardTitle,
} from "../ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "../ui/table";

type Props = {
  caseId: string;
};
type Person = {
  _id: string;
  caseId: string;
  name: string;
  role: string;
  status: "active" | "inactive" | "unknown";
  description: string;
  tags: string[];
  createdBy: string;
  createdAt: string;
  updatedAt: string;
};
function PersonTable({ caseId }: Props) {
  const { data, isLoading, error, refetch, isRefetching } = useQuery({
    queryKey: ["persons", caseId],

    queryFn: async () => {
      const result = await getPersonsByCaseId(caseId);

      if (!result.success) {
        throw new Error(result.message);
      }

      return result.persons;
    },

    enabled: !!caseId,
  });

  if (!caseId) return null;

  const persons = data ?? [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Persons</CardTitle>

        <CardAction>
          <Button
            variant="outline"
            onClick={() => refetch()}
            disabled={isRefetching}
          >
            <RefreshCcw className={isRefetching ? "animate-spin" : ""} />
            Refetch
          </Button>
        </CardAction>
      </CardHeader>

      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Serial No.</TableHead>
              <TableHead>Person ID</TableHead>
              <TableHead>Name</TableHead>
              <TableHead>Role</TableHead>
              <TableHead>Status</TableHead>
              <TableHead>Created at</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>

          <TableBody>
            {/* Loading */}
            {isLoading && (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8">
                  Loading persons...
                </TableCell>
              </TableRow>
            )}

            {/* Error */}
            {!isLoading && error && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-destructive py-8"
                >
                  {error.message}
                </TableCell>
              </TableRow>
            )}

            {/* Empty */}
            {!isLoading && !error && persons.length === 0 && (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="text-center text-muted-foreground py-8"
                >
                  No persons found for this case.
                </TableCell>
              </TableRow>
            )}

            {/* Persons */}
            {!isLoading &&
              !error &&
              persons.map((person, index) => (
                <TableRow key={person._id}>
                  <TableCell>{index + 1}</TableCell>

                  <TableCell className="font-mono text-xs">
                    {person._id}
                  </TableCell>

                  <TableCell className="font-medium">{person.name}</TableCell>

                  <TableCell>{person.role || "N/A"}</TableCell>

                  <TableCell>
                    <span
                      className={`rounded-md px-2 py-1 text-xs font-medium ${
                        person.status === "active"
                          ? "bg-green-500/10 text-green-600"
                          : person.status === "inactive"
                            ? "bg-red-500/10 text-red-600"
                            : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {person.status}
                    </span>
                  </TableCell>

                  <TableCell>
                    {new Date(person.createdAt).toLocaleDateString()}
                  </TableCell>

                  <TableCell>
                    <div className="flex justify-end gap-1">
                      <Link href={`/dashboard/person/${person._id}`}>
                        <Button variant="outline" size="default">
                          <Eye />
                          View
                        </Button>
                      </Link>

                      <DeletePersonAlert personId={person._id} />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}

export default PersonTable;
