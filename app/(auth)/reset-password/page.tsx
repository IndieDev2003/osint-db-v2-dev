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
import ReqPasswordReset from "../_components/forms/ReqPasswordReset";

export default function ResetPasswordPageWithoutToken() {
  return (
    <Card className="max-w-md w-full">
      <CardHeader>
        <CardTitle>Reset Your Password</CardTitle>
        <CardDescription>
          Enter your registered email address and we&apos;ll send you a link to
          reset your password.
        </CardDescription>
        <CardAction>
          <Link href="/login">
            <Button variant="outline">Login</Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <ReqPasswordReset />
      </CardContent>
    </Card>
  );
}
