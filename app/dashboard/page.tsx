import {
  AlertTriangle,
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  FileSearch,
  Fingerprint,
  Radar,
  ShieldAlert,
  ShieldCheck,
  Users,
} from "lucide-react";
import Link from "next/link";
import AddCaseDrawer from "@/components/drawers/AddCaseDrawer";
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
import { getDashboardOverview } from "@/lib/server/dashboard.server";

export const dynamic = "force-dynamic";

const QUICK_TOOLS = [
  { slug: "domain-lookup", label: "Domain Intelligence" },
  { slug: "ip-lookup", label: "IP Intelligence" },
  { slug: "dns-lookup", label: "DNS & SPF/DMARC" },
  { slug: "ssl-certificate-checker", label: "SSL/TLS Inspector" },
  { slug: "http-header-checker", label: "HTTP Security Headers" },
  { slug: "url-analyzer", label: "URL Redirect & Defang" },
];

async function DashboardPage() {
  const overview = await getDashboardOverview();
  const stats = overview?.stats ?? {
    totalCases: 0,
    activeCases: 0,
    criticalCases: 0,
    totalEvidence: 0,
    totalPersons: 0,
    totalEntities: 0,
    totalIocs: 0,
    totalBlogs: 0,
  };

  const statCards = [
    {
      label: "Total Cases",
      value: stats.totalCases,
      sub: `${stats.activeCases} active`,
      icon: BriefcaseBusiness,
      href: "/dashboard/cases",
    },
    {
      label: "Critical Active",
      value: stats.criticalCases,
      sub: "High-priority triage",
      icon: AlertTriangle,
      href: "/dashboard/cases",
    },
    {
      label: "Digital Evidence",
      value: stats.totalEvidence,
      sub: "SHA-256 & R2 tracked",
      icon: FileSearch,
      href: "/dashboard/cases",
    },
    {
      label: "Entities & Persons",
      value: stats.totalEntities + stats.totalPersons,
      sub: `${stats.totalEntities} entities · ${stats.totalPersons} persons`,
      icon: Fingerprint,
      href: "/dashboard/entities",
    },
    {
      label: "Threat IOCs",
      value: stats.totalIocs,
      sub: "Indicators tracked",
      icon: ShieldAlert,
      href: "/dashboard/iocs",
    },
    {
      label: "Research Articles",
      value: stats.totalBlogs,
      sub: "Drafts & published",
      icon: BookOpen,
      href: "/dashboard/blogs",
    },
  ];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <Badge variant="secondary">OSINT Workspace</Badge>
              <Badge variant="outline" className="gap-1">
                <ShieldCheck className="size-3" />
                Active Session
              </Badge>
            </div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
              Welcome back, {overview?.userName ?? "Researcher"}
            </h1>
            <CardDescription>
              Run OSINT reconnaissance, manage investigations, verify evidence
              custody, and publish cybersecurity research.
            </CardDescription>
          </div>
          <div className="flex flex-wrap gap-2">
            <AddCaseDrawer />
            <Link href="/dashboard/tools">
              <Button variant="outline">
                <Radar className="mr-1.5 size-4" />
                Open OSINT Toolkit
              </Button>
            </Link>
          </div>
        </CardHeader>

        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {statCards.map((card) => {
              const Icon = card.icon;
              return (
                <Link key={card.label} href={card.href} className="group">
                  <Card className="h-full transition-colors group-hover:bg-muted/40">
                    <CardHeader className="pb-2">
                      <div className="flex items-center justify-between">
                        <CardDescription>{card.label}</CardDescription>
                        <Icon className="size-4 text-muted-foreground" />
                      </div>
                      <CardTitle className="text-3xl">{card.value}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-xs text-muted-foreground">
                        {card.sub}
                      </p>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Quick OSINT Tools */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Radar className="size-5" />
            Quick Reconnaissance Launchpad
          </CardTitle>
          <CardDescription>
            Launch passive intelligence tools and attach findings directly to an
            investigation case.
          </CardDescription>
          <CardAction>
            <Link href="/dashboard/tools">
              <Button variant="outline" size="sm">
                All 15 Tools
                <ArrowRight className="ml-1.5 size-4" />
              </Button>
            </Link>
          </CardAction>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {QUICK_TOOLS.map((tool) => (
              <Link
                key={tool.slug}
                href={`/dashboard/tools/${tool.slug}`}
                className="flex items-center justify-between rounded-lg border p-3 text-sm font-medium transition hover:bg-muted/50"
              >
                <span>{tool.label}</span>
                <ArrowRight className="size-4 text-muted-foreground" />
              </Link>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Investigations */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Cases</CardTitle>
            <CardDescription>
              Latest investigation workspaces updated by you.
            </CardDescription>
            <CardAction>
              <Link href="/dashboard/cases">
                <Button variant="ghost" size="sm">
                  View All
                </Button>
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {!overview?.recentCases.length ? (
              <p className="text-sm text-muted-foreground">
                No cases yet. Create your first investigation to begin.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.recentCases.map((c) => (
                  <Link
                    key={c._id}
                    href={`/dashboard/cases/${c._id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3 transition hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{c.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Updated{" "}
                        {c.updatedAt
                          ? new Date(c.updatedAt).toLocaleDateString()
                          : "recently"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-1.5">
                      <Badge variant="outline" className="capitalize">
                        {c.status.replace("_", " ")}
                      </Badge>
                      <Badge
                        variant={
                          c.priority === "critical" || c.priority === "high"
                            ? "destructive"
                            : "secondary"
                        }
                        className="capitalize"
                      >
                        {c.priority}
                      </Badge>
                    </div>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Recent Tool Executions */}
        <Card>
          <CardHeader>
            <CardTitle>Recent Reconnaissance Queries</CardTitle>
            <CardDescription>
              Server-side OSINT lookups executed in your workspace.
            </CardDescription>
            <CardAction>
              <Link href="/dashboard/tools">
                <Button variant="ghost" size="sm">
                  Tools Hub
                </Button>
              </Link>
            </CardAction>
          </CardHeader>
          <CardContent>
            {!overview?.recentExecutions.length ? (
              <p className="text-sm text-muted-foreground">
                No recent tool executions logged yet.
              </p>
            ) : (
              <div className="space-y-3">
                {overview.recentExecutions.map((ex) => (
                  <Link
                    key={ex._id}
                    href={`/dashboard/tools/${ex.toolId}?q=${encodeURIComponent(ex.input)}`}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3 transition hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary">{ex.toolName}</Badge>
                        <span className="truncate font-mono text-xs">
                          {ex.input}
                        </span>
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {ex.summary}
                      </p>
                    </div>
                    <ArrowRight className="size-4 shrink-0 text-muted-foreground" />
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent Evidence & Quick Modules */}
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Recent Evidence</CardTitle>
            <CardDescription>
              Latest artifacts with SHA-256 integrity and custody trails.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!overview?.recentEvidences.length ? (
              <p className="text-sm text-muted-foreground">
                No evidence records yet.
              </p>
            ) : (
              <div className="space-y-2.5">
                {overview.recentEvidences.map((ev) => (
                  <Link
                    key={ev._id}
                    href={`/dashboard/evidence/${ev._id}`}
                    className="flex items-center justify-between gap-3 rounded-lg border p-3 transition hover:bg-muted/40"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{ev.title}</p>
                      <p className="text-xs capitalize text-muted-foreground">
                        {ev.type}
                      </p>
                    </div>
                    <Badge variant="outline" className="capitalize">
                      {ev.status.replace("_", " ")}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workspace Shortcuts</CardTitle>
            <CardDescription>
              Jump directly to intelligence repositories and publishing.
            </CardDescription>
          </CardHeader>
          <CardContent className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/dashboard/entities"
              className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/40"
            >
              <Fingerprint className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Entity Intelligence</p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalEntities} entities stored
                </p>
              </div>
            </Link>
            <Link
              href="/dashboard/iocs"
              className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/40"
            >
              <ShieldAlert className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium">IOC Repository</p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalIocs} indicators tracked
                </p>
              </div>
            </Link>
            <Link
              href="/dashboard/person"
              className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/40"
            >
              <Users className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Person Profiles</p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalPersons} persons tracked
                </p>
              </div>
            </Link>
            <Link
              href="/dashboard/blogs"
              className="flex items-center gap-3 rounded-lg border p-3 hover:bg-muted/40"
            >
              <BookOpen className="size-5 text-primary" />
              <div>
                <p className="text-sm font-medium">Research Publishing</p>
                <p className="text-xs text-muted-foreground">
                  {stats.totalBlogs} articles
                </p>
              </div>
            </Link>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default DashboardPage;
