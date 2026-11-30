"use client";
import { useForm } from "@tanstack/react-form";
import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

function VerifyEmailForm() {
  const [loading, setLoading] = useState<boolean>(false);
  const form = useForm({
    defaultValues: {
      email: "",
    },
    onSubmit: async ({ value }) => {
      setLoading(true);
      try {
        await authClient.sendVerificationEmail({
          ...value,
          fetchOptions: {
            onSuccess: () => {
              toast.success("Verification link sent!", {
                description:
                  "Please check your inbox and click the link to verify your account.",
              });
            },
            onError: (context) => {
              toast.error(
                context.error.message || "Failed to send verification email",
                {
                  description: context.error.name,
                },
              );
            },
          },
        });
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.stopPropagation();
        e.preventDefault();
        form.handleSubmit();
      }}
    >
      <form.Field name="email">
        {(field) => (
          <Field>
            <Label htmlFor={field.name}>Your Email</Label>
            <Input
              id={field.name}
              name={field.name}
              placeholder="jane@doe.com"
              type="email"
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              enterKeyHint="done"
              required
              disabled={loading}
              value={field.state.value}
              onChange={(e) => field.handleChange(e.target.value)}
            />
          </Field>
        )}
      </form.Field>
      <Button disabled={loading} className="mt-2 w-full" type="submit">
        {loading ? (
          <Loader2 className="size-4 animate-spin" />
        ) : (
          "Send Verification Email"
        )}
      </Button>
    </form>
  );
}

export default VerifyEmailForm;
