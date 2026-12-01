"use client";

import { useQueryClient } from "@tanstack/react-query";
import { Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { deleteCaseById } from "@/lib/server/cases.server";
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
  caseId: string;
};

function DeleteCaseAlert({ caseId }: Props) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  async function deleteCaseHandler(
    event: React.MouseEvent<HTMLButtonElement>,
    id: string,
  ) {
    event.preventDefault();
    setIsDeleting(true);

    try {
      const result = await deleteCaseById(id);
      if (!result.success) {
        toast.error(result.message);
        return;
      }

      await queryClient.invalidateQueries({ queryKey: ["user-cases"] });
      toast.success(result.message, {
        description: "Case and associated records deleted.",
      });
      setOpen(false);
      router.refresh();
    } catch {
      toast.error("Something went wrong while deleting the case.");
    } finally {
      setIsDeleting(false);
    }
  }

  return (
    <AlertDialog open={open} onOpenChange={isDeleting ? undefined : setOpen}>
      <AlertDialogTrigger
        render={<Button variant={"destructive"} size={"sm"} />}
      >
        <Trash2 />
        Delete Case
      </AlertDialogTrigger>
      <AlertDialogContent size="default">
        <AlertDialogHeader>
          <AlertDialogTitle>
            Are you sure you want to delete this case?
          </AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. All persons and evidence associated
            with this case will be permanently deleted.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel variant={"outline"} disabled={isDeleting}>
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            variant={"destructive"}
            disabled={isDeleting}
            onClick={(event) => deleteCaseHandler(event, caseId)}
          >
            {isDeleting ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Deleting...
              </>
            ) : (
              "Delete"
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}

export default DeleteCaseAlert;
