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

type Props = {
  params: Promise<{
    id: string;
  }>;
};

async function CaseGraphPage({ params }: Props) {
  const { id } = await params;

  return (
    <Card>
      <CardHeader>
        <CardTitle>Case Relationship Graph</CardTitle>
        <CardDescription>
          Interactive entity and relationship mapping for case {id} is currently
          in development.
        </CardDescription>
        <CardAction>
          <Link href={`/dashboard/cases/${id}`}>
            <Button variant="outline">Back to Case</Button>
          </Link>
        </CardAction>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Entity schemas and graph layout types are defined under{" "}
          <code>lib/types/</code> and will power this view once backend
          persistence is connected.
        </p>
      </CardContent>
    </Card>
  );
}

export default CaseGraphPage;
