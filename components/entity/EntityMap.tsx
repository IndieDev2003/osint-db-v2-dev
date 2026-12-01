import Link from "next/link";
import { Button } from "../ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../ui/card";

type Props = {
  caseId?: string;
};

function EntityMap({ caseId }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Entity Map</CardTitle>
        <CardDescription>
          Visualize entities and investigative relationships linked to this case
          (in development).
        </CardDescription>
        {caseId && (
          <CardAction>
            <Link href={`/dashboard/cases/${caseId}/graph`}>
              <Button variant="outline">Open Graph View</Button>
            </Link>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground">
          Entity and relationship graph rendering is not yet connected to live
          case records.
        </p>
      </CardContent>
    </Card>
  );
}

export default EntityMap;
