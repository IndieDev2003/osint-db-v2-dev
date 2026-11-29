"use client";

import { useQuery } from "@tanstack/react-query";
import { getCaseById } from "@/lib/server/cases.server";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";

import {
  FolderOpen,
  CalendarDays,
  Clock,
  Tag,
  AlertCircle,
} from "lucide-react";

type Props = {
  caseId?: string;
};

function PersonCaseInfo({ caseId }: Props) {
  const {
    data: caseData,
    isLoading,
    error,
  } = useQuery({
    queryKey: ["cases", caseId],

    queryFn: async () => {
      if (!caseId) throw new Error("Case ID is required");

      const result = await getCaseById(caseId);

      if (!result!.success) {
        throw new Error(result!.message);
      }

      return result!.data;
    },

    enabled: !!caseId,
  });

  if (!caseId) return null;

  return (
    <Dialog>
      <DialogTrigger render={<Button />}>
        <FolderOpen />
        Case Info
      </DialogTrigger>

      <DialogContent className="sm:max-w-3xl max-h-[85vh] overflow-y-auto">
        {isLoading && (
          <div className="py-10 text-center text-muted-foreground">
            Loading case information...
          </div>
        )}

        {error && (
          <div className="py-10 flex flex-col items-center gap-2 text-destructive">
            <AlertCircle />
            {error.message}
          </div>
        )}

        {caseData && (
          <>
            <DialogHeader>
              <div className="flex items-center gap-2">
                <FolderOpen className="size-5" />

                <DialogTitle className="text-xl">{caseData.title}</DialogTitle>
              </div>

              <DialogDescription>Case ID: {caseId}</DialogDescription>
            </DialogHeader>

            <Separator />

            <div className="space-y-5">
              {/* Description */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm">Case Description</h3>

                <p className="text-sm text-muted-foreground leading-relaxed">
                  {caseData.description || "No description available."}
                </p>
              </div>

              {/* Status and Priority */}
              <div className="grid grid-cols-2 gap-2">
                <Card>
                  <CardHeader>
                    <CardTitle>Status</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Badge variant="outline">{caseData.status}</Badge>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Priority</CardTitle>
                  </CardHeader>
                  <CardContent className="">
                    <Badge variant="destructive">{caseData.priority}</Badge>
                  </CardContent>
                </Card>
              </div>

              {/* Tags */}
              <div className="space-y-2">
                <h3 className="font-semibold text-sm flex items-center gap-2">
                  <Tag className="size-4" />
                  Tags
                </h3>

                <div className="flex flex-wrap gap-2">
                  {caseData.tags?.length > 0 ? (
                    caseData.tags.map((tag: string) => (
                      <Badge key={tag} variant="secondary">
                        {tag}
                      </Badge>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground">
                      No tags available.
                    </p>
                  )}
                </div>
              </div>

              <Separator />

              {/* Dates */}
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-2">
                    <CalendarDays className="size-4" />
                    Created At
                  </p>

                  <p>
                    {caseData.createdAt
                      ? new Date(caseData.createdAt).toLocaleString()
                      : "N/A"}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-muted-foreground flex items-center gap-2">
                    <Clock className="size-4" />
                    Last Updated
                  </p>

                  <p>
                    {caseData.updatedAt
                      ? new Date(caseData.updatedAt).toLocaleString()
                      : "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </>
        )}
      </DialogContent>
    </Dialog>
  );
}

export default PersonCaseInfo;
