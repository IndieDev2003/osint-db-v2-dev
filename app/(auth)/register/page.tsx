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
import RegisterForm from "../_components/forms/RegisterForm";

export default function RegisterPage() {
  return (
    <Card className="max-w-md w-full">
      <CardHeader>
        <CardTitle>Create an Account</CardTitle>
        <CardDescription>
          Create your OSINT account to collaborate, publish research, and track
          intelligence cases.
        </CardDescription>
        <CardAction>
          <Link href="/login">
            <Button variant="secondary">Login</Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <RegisterForm />
      </CardContent>
    </Card>
  );
}
