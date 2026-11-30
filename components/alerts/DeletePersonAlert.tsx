"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";

import { deletePersonById } from "@/lib/server/persons.server";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "../ui/alert-dialog";

import { Button } from "../ui/button";

type Props = {
  personId: string;
};

function DeletePersonAlert({ personId }: Props) {
  const queryClient = useQueryClient();
  const [open, setOpen] = useState(false);

  const deleteMutation = useMutation({
    mutationFn: async () => {
      const result = await deletePersonById(personId);

      if (!result.success) {
        throw new Error(result.message || "Failed to delete person");
      }

      return result;
    },

    onSuccess: async (result) => {
      toast.success(result.message || "Person deleted successfully");

      // Refresh persons-related queries.
      await Promise.all([
        queryClient.invalidateQueries({
          queryKey: ["user-persons"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["persons"],
        }),
        queryClient.invalidateQueries({
          queryKey: ["person", personId],
        }),
      ]);

      setOpen(false);
    },

    onError: (error) => {
      toast.error(
        error instanceof Error
          ? error.message
          : "Something went wrong while deleting person",
      );
    },
  });

  return (
    <AlertDialog
      open={open}
      onOpenChange={deleteMutation.isPending ? undefined : setOpen}
    >
      <AlertDialogTrigger
        render={
          <Button variant="destructive">
            <Trash className="mr-2 size-4" />
            Delete
          </Button>
        }
      />

      <AlertDialogContent size="default">
        <AlertDialogHeader>
          <AlertDialogTitle>Delete Person?</AlertDialogTitle>

          <AlertDialogDescription>
            Are you sure you want to delete this person? This action cannot be
            undone. Any evidence references associated with this person will
            also be removed.
          </AlertDialogDescription>
        </AlertDialogHeader>

        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleteMutation.isPending}>
            Cancel
          </AlertDialogCancel>

          <AlertDialogAction
            variant="destructive"
            disabled={deleteMutation.isPending}
            onClick={(event) => {
              event.preventDefault();
              deleteMutation.mutate();
            }}
          >
            {deleteMutation.isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash className="mr-2 size-4" />
                Delete Person
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeletePersonAlert;
