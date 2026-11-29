
"use client"

import { useState } from "react"
import { useMutation, useQueryClient } from "@tanstack/react-query"
import { Trash2Icon, Loader2 } from "lucide-react"

import {
    AlertDialog,
    AlertDialogAction,
    AlertDialogCancel,
    AlertDialogContent,
    AlertDialogDescription,
    AlertDialogFooter,
    AlertDialogHeader,
    AlertDialogMedia,
    AlertDialogTitle,
    AlertDialogTrigger,
} from "@/components/ui/alert-dialog"

import { Button } from "@/components/ui/button"
import { deleteEvidenceById } from "@/lib/server/evidences.server"

type Props = {
    evidenceId: string
}

function DeleteEvidenceAlert({ evidenceId }: Props) {
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [error, setError] = useState("")

    const { mutate, isPending } = useMutation({
        mutationKey: ["delete-evidence", evidenceId],

        mutationFn: async () => {
            const result = await deleteEvidenceById(evidenceId)

            if (!result.success) {
                throw new Error(result.message || "Failed to delete evidence")
            }

            return result
        },

        onSuccess: async () => {
            // Refresh evidence queries.
            // Change this key if your EvidenceTable uses a different query key.
            await queryClient.invalidateQueries({
                queryKey: ["evidences"],
            })

            setError("")
            setOpen(false)
        },

        onError: (error) => {
            setError(error.message || "Something went wrong")
        },
    })

    const handleDelete = (event: React.MouseEvent<HTMLButtonElement>) => {
        event.preventDefault()

        if (!evidenceId) {
            setError("Invalid evidence ID")
            return
        }

        setError("")
        mutate()
    }

    return (
        <AlertDialog open={open} onOpenChange={setOpen}>
            <AlertDialogTrigger
                render={
                    <Button variant="destructive" size="default">
                        <Trash2Icon />
                        Delete
                    </Button>
                }
            />

            <AlertDialogContent size="sm">
                <AlertDialogMedia className="m-auto">
                    <Trash2Icon className="size-6" />
                </AlertDialogMedia>

                <AlertDialogHeader>
                    <AlertDialogTitle>
                        Delete Evidence
                    </AlertDialogTitle>

                    <AlertDialogDescription>
                        Are you sure you want to delete this evidence?
                        This action cannot be undone.
                    </AlertDialogDescription>
                </AlertDialogHeader>

                {error && (
                    <p className="text-sm text-destructive">
                        {error}
                    </p>
                )}

                <AlertDialogFooter className="flex-1">
                    <AlertDialogCancel
                        disabled={isPending}
                        className="flex-1"
                    >
                        Cancel
                    </AlertDialogCancel>

                    <AlertDialogAction
                        onClick={handleDelete}
                        disabled={isPending}
                        variant="destructive"
                        className="flex-1"
                    >
                        {isPending ? (
                            <>
                                <Loader2 className="animate-spin" />
                                Deleting...
                            </>
                        ) : (
                            <>
                                <Trash2Icon />
                                Delete
                            </>
                        )}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    )
}

export default DeleteEvidenceAlert
