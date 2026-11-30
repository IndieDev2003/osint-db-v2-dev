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
import VerifyEmailForm from "../_components/forms/VerifyEmailForm";

export default function VerifyPage() {
  return (
    <Card className="max-w-md w-full">
      <CardHeader>
        <CardTitle>Verify Your Email</CardTitle>
        <CardDescription>
          Enter your email below to receive a new account verification link.
        </CardDescription>
        <CardAction>
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <VerifyEmailForm />
      </CardContent>
    </Card>
  );
}
