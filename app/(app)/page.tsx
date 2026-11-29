import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import Link from "next/link";

type Props = {};

function Home({}: Props) {
  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <Card className="w-full max-w-3xl">
        <CardHeader>
          <CardTitle>OSINT Engine</CardTitle>
          <CardDescription>
            Lorem ipsum dolor sit amet consectetur, adipisicing elit. Similique
            consequuntur ipsa eligendi?
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 pt-2">
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline">
              <Link href="/register">Register</Link>
            </Button>
            <Button>
              <Link href="/login">Login</Link>
            </Button>
            <Button variant="ghost">
              <Link href="/dashboard">Dashboard</Link>
            </Button>
            <Button variant="ghost">
              <Link href="/blogs">Blogs</Link>
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

export default Home;
