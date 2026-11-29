
"use client";

import { useForm } from "@tanstack/react-form";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";

import {
  UserRound,
  Tags,
  FileText,
  ShieldCheck,
  Loader2,
  X,
} from "lucide-react";

import { addPersonWithCaseId } from "@/lib/server/persons.server";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Field, FieldLabel, FieldError } from "@/components/ui/field";
import { Badge } from "@/components/ui/badge";
import { DrawerClose } from "../ui/drawer";

type Props = {
  caseId: string;
};

type PersonStatus = "active" | "inactive" | "unknown";

type PersonPayload = {
  name: string;
  role: string;
  status: PersonStatus;
  description: string;
  tags: string[];
};

const statusOptions: {
  label: string;
  value: PersonStatus;
  description: string;
}[] = [
    {
      label: "Active",
      value: "active",
      description: "Currently relevant",
    },
    {
      label: "Inactive",
      value: "inactive",
      description: "No longer active",
    },
    {
      label: "Unknown",
      value: "unknown",
      description: "Not yet established",
    },
  ];

function AddPersonForm({ caseId }: Props) {
  const queryClient = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationKey: ["add-person", caseId],

    mutationFn: async (payload: PersonPayload) => {
      const result = await addPersonWithCaseId({
        caseId,
        payload,
      });

      if (!result.success) {
        throw new Error(result.message || "Failed to add person.");
      }

      return result;
    },

    onSuccess: async () => {
      toast.success("Person added successfully.");

      await queryClient.invalidateQueries({
        queryKey: ["persons", caseId],
      });

      form.reset();
    },

    onError: (error) => {
      toast.error(error.message || "Failed to add person.");
    },
  });

  const form = useForm({
    defaultValues: {
      name: "",
      role: "",
      status: "active" as PersonStatus,
      description: "",
      tags: "",
    },

    onSubmit: async ({ value }) => {
      const personData: PersonPayload = {
        name: value.name.trim(),
        role: value.role.trim(),
        status: value.status,
        description: value.description.trim(),
        tags: [
          ...new Set(
            value.tags
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean)
          ),
        ],
      };

      mutate(personData);
    },
  });

  if (!caseId) return null;

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
      className="flex flex-col gap-6"
    >
      {/* Personal Information */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <UserRound className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Personal Information
            </h3>
            <p className="text-xs text-muted-foreground">
              Identify the person involved in this investigation.
            </p>
          </div>
        </div>

        <form.Field
          name="name"
          validators={{
            onChange: ({ value }) => {
              if (!value.trim()) return "Person's name is required.";
              if (value.trim().length > 150)
                return "Name cannot exceed 150 characters.";
              return undefined;
            },
          }}
        >
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name}>
                Full Name <span className="text-destructive">*</span>
              </FieldLabel>

              <Input
                id={field.name}
                name={field.name}
                placeholder="e.g. John Doe"
                autoComplete="off"
                value={field.state.value}
                disabled={isPending}
                onBlur={field.handleBlur}
                onChange={(e) =>
                  field.handleChange(e.target.value)
                }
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

        <form.Field name="role">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name}>
                Role / Relationship
              </FieldLabel>

              <Input
                id={field.name}
                name={field.name}
                placeholder="e.g. Suspect, Witness, Victim, Investigator"
                value={field.state.value}
                disabled={isPending}
                onBlur={field.handleBlur}
                onChange={(e) =>
                  field.handleChange(e.target.value)
                }
              />

              <p className="text-xs text-muted-foreground">
                Describe their connection to this investigation.
              </p>
            </Field>
          )}
        </form.Field>
      </section>

      {/* Investigation Status */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <ShieldCheck className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Investigation Status
            </h3>
            <p className="text-xs text-muted-foreground">
              Set the current status of this person.
            </p>
          </div>
        </div>

        <form.Field name="status">
          {(field) => (
            <Field>
              <div className="grid grid-cols-3 gap-2">
                {statusOptions.map((option) => {
                  const selected =
                    field.state.value === option.value;

                  return (
                    <button
                      key={option.value}
                      type="button"
                      disabled={isPending}
                      onClick={() =>
                        field.handleChange(option.value)
                      }
                      className={`rounded-lg border p-3 text-left transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${selected
                          ? "border-primary bg-primary/5 ring-1 ring-primary"
                          : "border-border hover:bg-muted/50"
                        }`}
                    >
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-sm font-medium">
                          {option.label}
                        </span>

                        <span
                          className={`size-2 rounded-full ${option.value === "active"
                              ? "bg-green-500"
                              : option.value === "inactive"
                                ? "bg-muted-foreground"
                                : "bg-yellow-500"
                            }`}
                        />
                      </div>

                      <p className="mt-1 text-[11px] leading-4 text-muted-foreground">
                        {option.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </Field>
          )}
        </form.Field>
      </section>

      {/* Additional Details */}
      <section className="space-y-4">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <FileText className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Additional Details
            </h3>
            <p className="text-xs text-muted-foreground">
              Add relevant information and investigation notes.
            </p>
          </div>
        </div>

        <form.Field name="description">
          {(field) => (
            <Field>
              <FieldLabel htmlFor={field.name}>
                Description
              </FieldLabel>

              <Textarea
                id={field.name}
                name={field.name}
                placeholder="Add background information, observations, known connections, or other relevant details..."
                rows={5}
                className="min-h-28 resize-y"
                value={field.state.value}
                disabled={isPending}
                onBlur={field.handleBlur}
                onChange={(e) =>
                  field.handleChange(e.target.value)
                }
              />

              <div className="flex justify-end">
                <span className="text-xs text-muted-foreground">
                  {field.state.value.length} characters
                </span>
              </div>
            </Field>
          )}
        </form.Field>
      </section>

      {/* Tags */}
      <section className="space-y-3">
        <div className="flex items-center gap-2">
          <div className="flex size-9 items-center justify-center rounded-lg bg-primary/10 text-primary">
            <Tags className="size-4" />
          </div>

          <div>
            <h3 className="text-sm font-semibold">
              Classification Tags
            </h3>
            <p className="text-xs text-muted-foreground">
              Add keywords to organize and find this person.
            </p>
          </div>
        </div>

        <form.Field name="tags">
          {(field) => {
            const tags = field.state.value
              .split(",")
              .map((tag) => tag.trim())
              .filter(Boolean);

            return (
              <Field>
                <Input
                  id={field.name}
                  name={field.name}
                  placeholder="e.g. suspect, witness, important"
                  value={field.state.value}
                  disabled={isPending}
                  onBlur={field.handleBlur}
                  onChange={(e) =>
                    field.handleChange(e.target.value)
                  }
                />

                <p className="text-xs text-muted-foreground">
                  Separate multiple tags using commas.
                </p>

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 pt-1">
                    {tags.map((tag, index) => (
                      <Badge
                        key={`${tag}-${index}`}
                        variant="secondary"
                        className="gap-1"
                      >
                        {tag}
                      </Badge>
                    ))}
                  </div>
                )}
              </Field>
            );
          }}
        </form.Field>
      </section>

      {/* Actions */}
      <div className=" bottom-0 -mx-1 border-t  px-1 pb-1 pt-4">
        <div className="flex gap-2">
          <DrawerClose >
            <Button
              type="button"
              variant="outline"
              className="flex-1"
              disabled={isPending}
            >
              <X className="mr-2 size-4" />
              Cancel
            </Button>
          </DrawerClose>

          <Button
            type="submit"
            className="flex-1"
            disabled={isPending}
          >
            {isPending ? (
              <>
                <Loader2 className="mr-2 size-4 animate-spin" />
                Adding Person...
              </>
            ) : (
              <>
                <UserRound className="mr-2 size-4" />
                Add Person
              </>
            )}
          </Button>
        </div>

        <p className="mt-2 text-center text-[11px] text-muted-foreground">
          Person will be added to this investigation.
        </p>
      </div>
    </form>
  );
}

export default AddPersonForm;
