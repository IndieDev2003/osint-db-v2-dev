import { ArrowRight, Radar } from "lucide-react";
import Link from "next/link";
import ToolsDirectory from "@/components/tools/ToolsDirectory";
import { Badge } from "@/components/ui/badge";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { getRecentToolExecutions } from "@/lib/server/recon.server";

export const dynamic = "force-dynamic";

export default async function DashboardToolsPage() {
  const recentExecutions = await getRecentToolExecutions(8);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-2xl font-bold">
            <Radar className="size-6" />
            OSINT Reconnaissance Toolkit
          </CardTitle>
          <CardDescription>
            Run passive domain, IP, DNS, SSL/TLS, HTTP header, email, URL, and
            cryptocurrency intelligence checks, then save results straight to an
            investigation case.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ToolsDirectory basePath="/dashboard/tools" />
        </CardContent>
      </Card>

      {recentExecutions.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Workspace Queries</CardTitle>
            <CardDescription>
              Re-run or inspect your recent server-side OSINT lookups.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-2.5">
            {recentExecutions.map((item) => (
              <Link
                key={item._id}
                href={`/dashboard/tools/${item.toolId}?q=${encodeURIComponent(item.input)}`}
                className="flex items-center justify-between gap-3 rounded-lg border p-3 transition hover:bg-muted/40"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <Badge variant="secondary">{item.toolName}</Badge>
                    <span className="truncate font-mono text-xs">
                      {item.input}
                    </span>
                  </div>
                  <p className="mt-1 truncate text-xs text-muted-foreground">
                    {item.summary}
                  </p>
                </div>
                <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
              </Link>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
