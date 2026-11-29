
"use client";

import { useForm } from "@tanstack/react-form";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import { addCaseAction } from "@/lib/actions/cases.actions";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

type CasePriority = "low" | "medium" | "high" | "critical";
type CaseStatus = "open" | "in_progress" | "closed";

const priorities: { label: string; value: CasePriority }[] = [
  { label: "Low", value: "low" },
  { label: "Medium", value: "medium" },
  { label: "High", value: "high" },
  { label: "Critical", value: "critical" },
];

const statuses: { label: string; value: CaseStatus }[] = [
  { label: "Open", value: "open" },
  { label: "In Progress", value: "in_progress" },
  { label: "Closed", value: "closed" },
];

function AddCaseForm() {
  const queryClient = useQueryClient();

  const form = useForm({
    defaultValues: {
      title: "",
      description: "",
      priority: "medium" as CasePriority,
      tags: "",
      status: "open" as CaseStatus,
      purpose: "",
    },

    onSubmit: async ({ value }) => {
      try {
        const result = await addCaseAction({
          ...value,
          tags: [
            ...new Set(
              value.tags
                .split(",")
                .map((tag) => tag.trim())
                .filter(Boolean)
            ),
          ],
        });

        if (!result.success) {
          toast.error(result.message || "Failed to create case.");
          return;
        }

        // Refresh the cases query.
        await queryClient.invalidateQueries({
          queryKey: ["user-cases"],
        });

        toast.success("Case created successfully!");

        form.reset();
      } catch (error) {
        console.error("Create case error:", error);
        toast.error("Something went wrong while creating the case.");
      }
    },
  });

  return (
    <form
      className="space-y-5"
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      {/* Case Title */}
      <form.Field
        name="title"
        validators={{
          onChange: ({ value }) =>
            !value.trim()
              ? "Case title is required"
              : value.trim().length > 200
                ? "Case title cannot exceed 200 characters"
                : undefined,
        }}
      >
        {(field) => (
          <Field>
            <FieldLabel htmlFor={field.name}>Case Title</FieldLabel>

            <Input
              id={field.name}
              name={field.name}
              placeholder="Enter investigation title"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />

            {field.state.meta.isTouched &&
              !field.state.meta.isValid && (
                <FieldError>
                  {field.state.meta.errors.join(", ")}
                </FieldError>
              )}
          </Field>
        )}
      </form.Field>

      {/* Description */}
      <form.Field name="description">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={field.name}>Description</FieldLabel>

            <Textarea
              id={field.name}
              name={field.name}
              placeholder="Describe the investigation..."
              rows={14}
              className="min-h-44"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </Field>
        )}
      </form.Field>

      {/* Purpose */}
      <form.Field name="purpose">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={field.name}>Purpose</FieldLabel>

            <Input
              id={field.name}
              name={field.name}
              placeholder="Describe the purpose of investigation..."
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </Field>
        )}
      </form.Field>

      {/* Priority */}
      <form.Field name="priority">
        {(field) => (
          <Field>
            <FieldLabel>Priority</FieldLabel>

            <Select
              value={field.state.value}
              onValueChange={(value) =>
                field.handleChange(value as CasePriority)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select priority" />
              </SelectTrigger>

              <SelectContent>
                {priorities.map((priority) => (
                  <SelectItem
                    key={priority.value}
                    value={priority.value}
                  >
                    {priority.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      </form.Field>

      {/* Status */}
      <form.Field name="status">
        {(field) => (
          <Field>
            <FieldLabel>Status</FieldLabel>

            <Select
              value={field.state.value}
              onValueChange={(value) =>
                field.handleChange(value as CaseStatus)
              }
            >
              <SelectTrigger>
                <SelectValue placeholder="Select status" />
              </SelectTrigger>

              <SelectContent>
                {statuses.map((status) => (
                  <SelectItem
                    key={status.value}
                    value={status.value}
                  >
                    {status.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </Field>
        )}
      </form.Field>

      {/* Tags */}
      <form.Field name="tags">
        {(field) => (
          <Field>
            <FieldLabel htmlFor={field.name}>Tags</FieldLabel>

            <Input
              id={field.name}
              name={field.name}
              placeholder="OSINT, Phishing, Malware"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(e) => field.handleChange(e.target.value)}
            />

            <p className="text-xs text-muted-foreground">
              Separate multiple tags with commas.
            </p>
          </Field>
        )}
      </form.Field>

      {/* Submit */}
      <form.Subscribe
        selector={(state) => [
          state.isSubmitting,
          state.canSubmit,
        ]}
      >
        {([isSubmitting, canSubmit]) => (
          <Button
            type="submit"
            className="w-full"
            disabled={!canSubmit || isSubmitting}
          >
            {isSubmitting ? "Creating Case..." : "Create Case"}
          </Button>
        )}
      </form.Subscribe>
    </form>
  );
}

export default AddCaseForm;
