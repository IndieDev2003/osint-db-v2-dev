import Link from "next/link";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import LoginForm from "../_components/forms/LoginForm";

export default function LoginPage() {
  return (
    <Card className="max-w-md w-full">
      <CardHeader>
        <CardTitle>Welcome back</CardTitle>
        <CardDescription>
          Sign in to your OSINT account to access your cases and investigations.
        </CardDescription>
        <CardAction>
          <Link href="/register">
            <Button variant="secondary">Register</Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <LoginForm />
      </CardContent>
    </Card>
  );
}
