import Link from "next/link";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <main className="min-h-[60vh] flex flex-col items-center justify-center text-center px-4">
      <h1 className="text-4xl font-bold tracking-tight mb-2">
        404 - Page Not Found
      </h1>
      <p className="text-muted-foreground mb-6">
        The page or resource you are looking for does not exist.
      </p>
      <Link href="/blogs">
        <Button>Return to Blogs</Button>
      </Link>
    </main>
  );
}
