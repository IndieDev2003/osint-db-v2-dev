import { ArrowUpRight, Radar } from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

interface ReconHistoryItem {
  _id: string;
  toolSlug: string;
  toolName: string;
  target: string;
  summary: string;
  collectedAt: string;
}

export default function CaseReconHistory({
  items,
}: {
  items: ReconHistoryItem[];
}) {
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Radar className="size-5" />
          Saved Reconnaissance History
        </CardTitle>
        <CardDescription>
          OSINT tool results attached to this investigation with collection
          provenance.
        </CardDescription>
        <CardAction>
          <Link href="/dashboard/tools">
            <Button variant="outline" size="sm">
              Run OSINT Tool
              <ArrowUpRight className="ml-1.5 size-4" />
            </Button>
          </Link>
        </CardAction>
      </CardHeader>

      <CardContent>
        {items.length === 0 ? (
          <p className="text-sm text-muted-foreground">
            No OSINT tool results saved to this case yet. Use &ldquo;Save to
            Investigation&rdquo; from any tool under Dashboard &rarr; Tools.
          </p>
        ) : (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item._id}
                className="flex flex-col justify-between gap-2 rounded-lg border p-3 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{item.toolName}</Badge>
                    <span className="font-mono text-xs font-medium">
                      {item.target}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  {item.collectedAt && (
                    <span className="text-xs text-muted-foreground">
                      {new Date(item.collectedAt).toLocaleString()}
                    </span>
                  )}
                  <Link
                    href={`/dashboard/tools/${item.toolSlug}?q=${encodeURIComponent(item.target)}`}
                  >
                    <Button variant="ghost" size="sm">
                      Re-run
                    </Button>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
