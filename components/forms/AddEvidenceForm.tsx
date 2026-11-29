"use client";

import { useState } from "react";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Loader2, FileUp, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";

import { DrawerClose } from "../ui/drawer";

import {
  addEvidenceWithCaseId,
  createEvidenceUploadUrl,
} from "@/lib/server/evidences.server";

/* =========================================
   TYPES
========================================= */

type Props = {
  caseId: string;
  personId?: string;
};

type EvidenceAttachment = {
  key: string;
  fileName: string;
  contentType: string;
  size: number;
};

type EvidencePayload = {
  title: string;
  description: string;
  type: "document" | "image" | "video" | "url" | "other";
  source: string;
  sourceUrl: string;
  status: "verified" | "unverified" | "under_review";
  tags: string[];
};

type EvidenceFormValues = {
  title: string;
  description: string;
  type: EvidencePayload["type"];
  source: string;
  sourceUrl: string;
  status: EvidencePayload["status"];
  tags: string;
};

const MAX_FILE_SIZE = 100 * 1024 * 1024;

/* =========================================
   COMPONENT
========================================= */

function AddEvidenceForm({ caseId, personId }: Props) {
  const queryClient = useQueryClient();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileInputKey, setFileInputKey] = useState(0);

  /* =========================================
     RESET FILE INPUT
  ========================================= */

  const resetSelectedFile = () => {
    setSelectedFile(null);
    setFileInputKey((previous) => previous + 1);
  };

  /* =========================================
     REACT QUERY MUTATION
  ========================================= */

  const { mutateAsync, isPending } = useMutation({
    mutationKey: ["add-evidence", caseId, personId],

    mutationFn: async ({
      payload,
      file,
    }: {
      payload: EvidencePayload;
      file: File | null;
    }) => {
      let attachment: EvidenceAttachment | null = null;

      /* =========================================
         1. UPLOAD FILE TO CLOUDFLARE R2
      ========================================= */

      if (file) {
        if (file.size <= 0) {
          throw new Error("Selected file is empty.");
        }

        if (file.size > MAX_FILE_SIZE) {
          throw new Error("Maximum file size is 100 MB.");
        }

        const contentType =
          file.type || "application/octet-stream";

        // Generate presigned upload URL.
        const upload = await createEvidenceUploadUrl({
          caseId,
          fileName: file.name,
          contentType,
          fileSize: file.size,
        });

        if (!upload.success) {
          throw new Error(
            upload.message || "Failed to generate upload URL."
          );
        }

        if (!upload.uploadUrl || !upload.key) {
          throw new Error("Invalid upload URL response.");
        }

        let response: Response;

        try {
          response = await fetch(upload.uploadUrl, {
            method: "PUT",
            headers: {
              "Content-Type": upload.contentType,
            },
            body: file,
          });
        } catch (error) {
          console.error("R2 Network / CORS Error:", {
            origin: window.location.origin,
            hostname: new URL(upload.uploadUrl).hostname,
            error,
          });

          throw new Error(
            "Could not connect to Cloudflare R2. Check the bucket CORS policy."
          );
        }

        if (!response.ok) {
          const errorText = await response.text();

          console.error("R2 HTTP Upload Error:", {
            status: response.status,
            statusText: response.statusText,
            response: errorText,
          });

          throw new Error(`R2 upload failed: ${response.status}`);
        }

        // Prepare attachment metadata.
        attachment = {
          key: upload.key,
          fileName: file.name,
          contentType: upload.contentType,
          size: file.size,
        };
      }

      /* =========================================
         2. SAVE EVIDENCE IN MONGODB
      ========================================= */

      const result = await addEvidenceWithCaseId({
        caseId,
        personId,
        payload: {
          ...payload,
          attachment,
        },
      });

      if (!result.success) {
        throw new Error(
          result.message || "Failed to save evidence."
        );
      }

      return result;
    },

    /* =========================================
       SUCCESS
    ========================================= */

    onSuccess: async () => {
      toast.success("Evidence added successfully");

      // Refresh case evidence.
      await queryClient.invalidateQueries({
        queryKey: ["evidences", caseId],
      });

      // Refresh person evidence if applicable.
      if (personId) {
        await queryClient.invalidateQueries({
          queryKey: ["person-evidences", personId],
        });
      }
    },

    /* =========================================
       ERROR
    ========================================= */

    onError: (error) => {
      console.error("Add Evidence Mutation Error:", error);

      toast.error(
        error instanceof Error
          ? error.message
          : "Failed to add evidence."
      );
    },
  });

  /* =========================================
     TANSTACK FORM
  ========================================= */

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      type: "document" as EvidencePayload["type"],
      source: "",
      sourceUrl: "",
      status: "unverified" as EvidencePayload["status"],
      tags: "",
    } satisfies EvidenceFormValues,

    onSubmit: async ({ value }) => {
      const payload: EvidencePayload = {
        title: value.title.trim(),
        description: value.description.trim(),
        type: value.type,
        source: value.source.trim(),
        sourceUrl: value.sourceUrl.trim(),
        status: value.status,

        tags: [
          ...new Set(
            value.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          ),
        ],
      };

      try {
        await mutateAsync({
          payload,
          file: selectedFile,
        });

        form.reset();
        resetSelectedFile();

      } catch (error) {
        // Mutation onError already displays the error toast.
        console.error("Evidence Form Submission Error:", error);
      }
    },
  });

  if (!caseId) {
    return null;
  }

  /* =========================================
     RENDER
  ========================================= */

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        event.stopPropagation();
        form.handleSubmit();
      }}
      className="space-y-5"
    >
      {/* =========================================
                EVIDENCE TITLE
            ========================================= */}

      <form.Field
        name="title"
        validators={{
          onChange: ({ value }) =>
            !value.trim()
              ? "Evidence title is required"
              : value.trim().length > 200
                ? "Title cannot exceed 200 characters"
                : undefined,
        }}
      >
        {(field) => (
          <Field>
            <FieldLabel>Evidence Title</FieldLabel>

            <Input
              placeholder="Enter evidence title"
              value={field.state.value}
              disabled={isPending}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.target.value)
              }
            />

            {field.state.meta.errors.length > 0 && (
              <FieldError>
                {field.state.meta.errors.join(", ")}
              </FieldError>
            )}
          </Field>
        )}
      </form.Field>

      {/* =========================================
                EVIDENCE TYPE
            ========================================= */}

      <form.Field name="type">
        {(field) => (
          <Field>
            <FieldLabel>Evidence Type</FieldLabel>

            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={field.state.value}
              disabled={isPending}
              onChange={(event) =>
                field.handleChange(
                  event.target.value as EvidencePayload["type"]
                )
              }
            >
              <option value="document">Document</option>
              <option value="image">Image</option>
              <option value="video">Video</option>
              <option value="url">URL / Website</option>
              <option value="other">Other</option>
            </select>
          </Field>
        )}
      </form.Field>

      {/* =========================================
                EVIDENCE SOURCE
            ========================================= */}

      <form.Field name="source">
        {(field) => (
          <Field>
            <FieldLabel>Evidence Source</FieldLabel>

            <Input
              placeholder="e.g. Instagram, Email, WhatsApp, CCTV"
              value={field.state.value}
              disabled={isPending}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.target.value)
              }
            />
          </Field>
        )}
      </form.Field>

      {/* =========================================
                SOURCE URL
            ========================================= */}

      <form.Field
        name="sourceUrl"
        validators={{
          onChange: ({ value }) => {
            if (!value.trim()) return undefined;

            try {
              const url = new URL(value.trim());

              if (
                !["http:", "https:"].includes(url.protocol)
              ) {
                return "Only HTTP and HTTPS URLs are allowed";
              }

              return undefined;
            } catch {
              return "Enter a valid URL";
            }
          },
        }}
      >
        {(field) => (
          <Field>
            <FieldLabel>Source URL / Reference</FieldLabel>

            <Input
              placeholder="https://example.com/evidence"
              value={field.state.value}
              disabled={isPending}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.target.value)
              }
            />

            <p className="text-xs text-muted-foreground">
              Original source URL, if available.
            </p>

            {field.state.meta.errors.length > 0 && (
              <FieldError>
                {field.state.meta.errors.join(", ")}
              </FieldError>
            )}
          </Field>
        )}
      </form.Field>

      {/* =========================================
                VERIFICATION STATUS
            ========================================= */}

      <form.Field name="status">
        {(field) => (
          <Field>
            <FieldLabel>Verification Status</FieldLabel>

            <select
              className="w-full rounded-md border bg-background px-3 py-2 text-sm"
              value={field.state.value}
              disabled={isPending}
              onChange={(event) =>
                field.handleChange(
                  event.target.value as EvidencePayload["status"]
                )
              }
            >
              <option value="unverified">Unverified</option>
              <option value="under_review">Under Review</option>
              <option value="verified">Verified</option>
            </select>
          </Field>
        )}
      </form.Field>

      {/* =========================================
                DESCRIPTION
            ========================================= */}

      <form.Field name="description">
        {(field) => (
          <Field>
            <FieldLabel>Description</FieldLabel>

            <Textarea
              placeholder="Describe the evidence, its relevance, and investigation findings..."
              rows={4}
              value={field.state.value}
              disabled={isPending}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.target.value)
              }
            />
          </Field>
        )}
      </form.Field>

      {/* =========================================
                TAGS
            ========================================= */}

      <form.Field name="tags">
        {(field) => (
          <Field>
            <FieldLabel>Tags</FieldLabel>

            <Input
              placeholder="screenshot, social-media, threat"
              value={field.state.value}
              disabled={isPending}
              onBlur={field.handleBlur}
              onChange={(event) =>
                field.handleChange(event.target.value)
              }
            />

            <p className="text-xs text-muted-foreground">
              Separate multiple tags using commas.
            </p>
          </Field>
        )}
      </form.Field>

      {/* =========================================
                R2 FILE UPLOAD
            ========================================= */}

      <Field>
        <FieldLabel htmlFor="evidence-file">
          Upload Evidence File
        </FieldLabel>

        <div className="space-y-3 rounded-lg border border-dashed p-4">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <FileUp className="size-5" />

            <span>
              Select a document, image, video, or other file
            </span>
          </div>

          <Input
            key={fileInputKey}
            id="evidence-file"
            type="file"
            disabled={isPending}
            onChange={(event) => {
              const file = event.target.files?.[0] ?? null;

              if (file && file.size > MAX_FILE_SIZE) {
                toast.error("Maximum file size is 100 MB.");
                resetSelectedFile();
                return;
              }

              setSelectedFile(file);
            }}
          />

          {selectedFile && (
            <div className="flex items-center justify-between gap-3 rounded-md bg-muted p-3">
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">
                  {selectedFile.name}
                </p>

                <p className="text-xs text-muted-foreground">
                  {(
                    selectedFile.size /
                    (1024 * 1024)
                  ).toFixed(2)}{" "}
                  MB
                </p>

                <p className="truncate text-xs text-muted-foreground">
                  {selectedFile.type ||
                    "application/octet-stream"}
                </p>
              </div>

              <Button
                type="button"
                variant="ghost"
                size="icon"
                disabled={isPending}
                onClick={resetSelectedFile}
                aria-label="Remove selected file"
              >
                <X className="size-4" />
              </Button>
            </div>
          )}

          <p className="text-xs text-muted-foreground">
            Maximum file size: 100 MB. File upload is optional.
          </p>
        </div>
      </Field>

      {/* =========================================
                FORM ACTIONS
            ========================================= */}

      <div className="space-y-2">
        <Button
          type="submit"
          disabled={isPending}
          className="w-full"
        >
          {isPending ? (
            <>
              <Loader2 className="size-4 animate-spin" />
              Uploading Evidence...
            </>
          ) : (
            "Add Evidence"
          )}
        </Button>

        <DrawerClose
          render={
            <Button
              type="button"
              variant="destructive"
              className="w-full"
              disabled={isPending}
              onClick={() => {
                form.reset();
                resetSelectedFile();
              }}
            >
              Close
            </Button>
          }
        />
      </div>
    </form>
  );
}

export default AddEvidenceForm;
