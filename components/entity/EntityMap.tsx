import { ArrowUpRight, Network } from "lucide-react";
import Link from "next/link";
import { Badge } from "../ui/badge";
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
  stats?: {
    persons: number;
    entities: number;
    evidences: number;
    relationships: number;
  };
};

function EntityMap({ caseId, stats }: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Network className="size-5" />
          Entity & Relationship Graph
        </CardTitle>
        <CardDescription>
          Explore interactive ELK.js network layouts connecting persons,
          intelligence entities, explicit relationships, and evidence.
        </CardDescription>
        {caseId && (
          <CardAction>
            <Link href={`/dashboard/cases/${caseId}/graph`}>
              <Button>
                Open Interactive Graph
                <ArrowUpRight className="ml-1.5 size-4" />
              </Button>
            </Link>
          </CardAction>
        )}
      </CardHeader>
      <CardContent>
        {stats ? (
          <div className="flex flex-wrap gap-3">
            <Badge variant="outline">Persons: {stats.persons}</Badge>
            <Badge variant="outline">Entities: {stats.entities}</Badge>
            <Badge variant="outline">Evidence: {stats.evidences}</Badge>
            <Badge variant="outline">
              Explicit Relationships: {stats.relationships}
            </Badge>
          </div>
        ) : (
          <p className="text-sm text-muted-foreground">
            Open the graph workspace to inspect nodes and relationships.
          </p>
        )}
      </CardContent>
    </Card>
  );
}

export default EntityMap;
