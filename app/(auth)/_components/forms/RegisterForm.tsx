"use client";
import { useForm } from "@tanstack/react-form";
import { Eye, EyeClosed } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

function RegisterForm() {
  const router = useRouter();
  const [showPass, setShowPass] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const form = useForm({
    defaultValues: {
      name: "",
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      setLoading(true);
      try {
        await authClient.signUp.email({
          ...value,
          fetchOptions: {
            onSuccess: () => {
              toast.success("Account created! Check your email to verify.");
              router.push("/verify");
            },
            onError: (ctx) => {
              toast.error(ctx.error.message || "Failed to create account");
            },
          },
        });
      } catch (err) {
        toast.error(
          err instanceof Error ? err.message : "Something went wrong",
        );
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        e.stopPropagation();
        form.handleSubmit();
      }}
    >
      <FieldGroup className="gap-3">
        <form.Field name="name">
          {(field) => (
            <Field>
              <Label htmlFor={field.name}>Full Name</Label>
              <Input
                required
                id={field.name}
                name={field.name}
                type="text"
                autoComplete="name"
                enterKeyHint="next"
                placeholder="Jane Doe"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                disabled={loading}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="email">
          {(field) => (
            <Field>
              <Label htmlFor={field.name}>Email</Label>
              <Input
                required
                id={field.name}
                name={field.name}
                type="email"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                placeholder="jane@doe.com"
                value={field.state.value}
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                disabled={loading}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <Field>
              <Label htmlFor={field.name}>Password</Label>
              <div className="flex gap-1">
                <Input
                  required
                  id={field.name}
                  name={field.name}
                  type={showPass ? "text" : "password"}
                  autoComplete="new-password"
                  enterKeyHint="done"
                  placeholder="At least 8 characters"
                  minLength={8}
                  maxLength={24}
                  value={field.state.value}
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  disabled={loading}
                />
                <Button
                  type="button"
                  variant="secondary"
                  aria-label={showPass ? "Hide password" : "Show password"}
                  aria-pressed={showPass}
                  onClick={() => setShowPass(!showPass)}
                  disabled={loading}
                >
                  {showPass ? <Eye /> : <EyeClosed />}
                </Button>
              </div>
            </Field>
          )}
        </form.Field>
      </FieldGroup>
      <Button type="submit" disabled={loading} className="w-full my-2">
        {loading ? "Creating account..." : "Register"}
      </Button>
      <p className="text-center text-sm text-neutral-600 dark:text-neutral-400">
        Already have an account?{" "}
        <Link
          className="text-blue-700 dark:text-amber-500 hover:underline"
          href="/login"
        >
          Login
        </Link>
      </p>
    </form>
  );
}

export default RegisterForm;
