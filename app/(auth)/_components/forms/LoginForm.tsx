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

function LoginForm() {
  const router = useRouter();
  const [showPass, setShowPass] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(false);

  const form = useForm({
    defaultValues: {
      email: "",
      password: "",
    },
    onSubmit: async ({ value }) => {
      setLoading(true);
      try {
        const { data, error } = await authClient.signIn.email({
          ...value,
        });
        if (error) {
          toast.error(error.message);
          return;
        }
        if (!data?.user?.emailVerified) {
          router.push("/verify");
          return;
        }
        router.push("/dashboard");
      } catch (err) {
        toast.error(err instanceof Error ? err.message : "Failed to sign in");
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
      <FieldGroup>
        <form.Field name="email">
          {(field) => (
            <Field>
              <Label htmlFor={field.name}>Your Email</Label>
              <Input
                required
                name={field.name}
                id={field.name}
                value={field.state.value}
                placeholder="jane@doe.com"
                onChange={(e) => field.handleChange(e.target.value)}
                onBlur={field.handleBlur}
                type="email"
                autoComplete="username"
                spellCheck={false}
                autoCapitalize="none"
                enterKeyHint="next"
                disabled={loading}
              />
            </Field>
          )}
        </form.Field>
        <form.Field name="password">
          {(field) => (
            <Field>
              <Label htmlFor={field.name}>Your Password</Label>
              <div className="flex gap-1">
                <Input
                  required
                  name={field.name}
                  id={field.name}
                  value={field.state.value}
                  placeholder="***********"
                  onChange={(e) => field.handleChange(e.target.value)}
                  onBlur={field.handleBlur}
                  type={showPass ? "text" : "password"}
                  autoComplete="current-password"
                  enterKeyHint="done"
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
              <Link
                href="/reset-password"
                className="-mt-2 text-right text-blue-600 hover:underline"
              >
                <p>forgot password, reset</p>
              </Link>
            </Field>
          )}
        </form.Field>
      </FieldGroup>

      <Button type="submit" disabled={loading} className="mt-2 w-full">
        {loading ? "Signing in..." : "Login"}
      </Button>
      <p className="mt-2 text-center">
        Don&apos;t have an account,{" "}
        <Link
          className="text-blue-700 dark:text-amber-500 hover:underline"
          href="/register"
        >
          Create new Account
        </Link>
      </p>
    </form>
  );
}

export default LoginForm;
