import {
  ArrowRight,
  BookOpen,
  BriefcaseBusiness,
  File,
  FileSearch,
  FileX2,
  Network,
  Notebook,
  NotebookIcon,
  Plus,
  ShieldCheck,
  Users,
  Workflow,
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
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

function DashboardPage() {
  return (
    <Card className="space-y-8">
      {/* Dashboard Header */}
      <CardHeader className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <Badge variant="secondary">OSINT Workspace</Badge>
            <Badge variant="outline" className="gap-1">
              <ShieldCheck className="size-3" />
              Investigation Platform
            </Badge>
          </div>

          <h1 className="text-3xl font-bold tracking-tight">OSINT Dashboard</h1>

          <p className="max-w-2xl text-sm text-muted-foreground sm:text-base">
            Manage investigations, organize evidence, connect entities, and
            document your research from one centralized workspace.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Link href={"/dashboard/blogs"}>
            <Button>
              <NotebookIcon />
              Add Blogs
            </Button>
          </Link>
          <Link href={"/dashboard/cases"}>
            <Button>
              <File />
              Add Case
            </Button>
          </Link>
        </div>
      </CardHeader>

      <CardContent>
        {/* Welcome / Hero Section */}
        <Card className="overflow-hidden">
          <CardContent className="relative p-6 sm:p-8">
            <div className="absolute -right-16 -top-20 size-64 rounded-full bg-primary/5 blur-3xl" />

            <div className="relative max-w-2xl space-y-4">
              <Badge variant="outline">Investigation Management</Badge>

              <h2 className="text-2xl font-semibold tracking-tight sm:text-3xl">
                Your investigations, organized in one place.
              </h2>

              <p className="text-sm leading-6 text-muted-foreground sm:text-base">
                Build structured investigation cases, collect digital evidence,
                manage associated persons, and maintain a clear record of your
                OSINT research.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <AddCaseDrawer />

                <Link href="/dashboard/blogs">
                  <Button variant="outline">
                    Explore Research Blogs
                    <ArrowRight className="ml-2 size-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Quick Actions
            </h2>
            <p className="text-sm text-muted-foreground">
              Start working on your investigation.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Plus className="size-5" />
                </div>

                <CardTitle className="text-base">Create a Case</CardTitle>

                <CardDescription>
                  Start a new investigation and organize its details.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Link href={"/dashboard/cases"}>
                  <Button>
                    <FileX2 />
                    Create Case
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="size-5" />
                </div>

                <CardTitle className="text-base">Publish Research</CardTitle>

                <CardDescription>
                  Write and manage OSINT, threat intelligence, and cybersecurity
                  articles.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Link href={"/dashboard/blogs"}>
                  <Button>
                    <Notebook /> Blogs
                  </Button>
                </Link>
              </CardContent>
            </Card>

            <Card className="transition-colors hover:bg-muted/40">
              <CardHeader>
                <div className="mb-2 flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileSearch className="size-5" />
                </div>

                <CardTitle className="text-base">
                  Manage Investigations
                </CardTitle>

                <CardDescription>
                  Keep your investigation records and research organized.
                </CardDescription>
              </CardHeader>

              <CardContent>
                <Link href="/dashboard/cases">
                  <Button variant="outline">
                    Explore Workspace
                    <ArrowRight className="ml-2 size-4" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Workspace Modules */}
        <section className="space-y-4">
          <div>
            <h2 className="text-xl font-semibold tracking-tight">
              Workspace Modules
            </h2>
            <p className="text-sm text-muted-foreground">
              The core components of your OSINT investigation workflow.
            </p>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <BriefcaseBusiness className="size-5 text-muted-foreground" />
                  <Badge variant="outline">Cases</Badge>
                </div>

                <CardTitle className="text-base">Case Management</CardTitle>

                <CardDescription>
                  Create investigations, track their progress, and organize case
                  information.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <FileSearch className="size-5 text-muted-foreground" />
                  <Badge variant="outline">Evidence</Badge>
                </div>

                <CardTitle className="text-base">Evidence Collection</CardTitle>

                <CardDescription>
                  Store documents, images, videos, audio, URLs, and other
                  investigation materials.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Users className="size-5 text-muted-foreground" />
                  <Badge variant="outline">Entities</Badge>
                </div>

                <CardTitle className="text-base">Person Management</CardTitle>

                <CardDescription>
                  Maintain records of people and their associations with
                  investigations.
                </CardDescription>
              </CardHeader>
            </Card>

            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <Network className="size-5 text-muted-foreground" />
                  <Badge variant="outline">Analysis</Badge>
                </div>

                <CardTitle className="text-base">
                  Relationship Analysis
                </CardTitle>

                <CardDescription>
                  Organize connections between entities and investigation
                  information.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </section>

        {/* Research & Documentation */}
        <section className="grid gap-4 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <BookOpen className="size-5" />
                </div>

                <div>
                  <CardTitle>Research & Knowledge</CardTitle>
                  <CardDescription>
                    Share knowledge with the research community.
                  </CardDescription>
                </div>
              </div>

              <CardAction>
                <Badge variant="secondary">Blog Platform</Badge>
              </CardAction>
            </CardHeader>

            <CardContent className="space-y-4">
              <p className="text-sm leading-6 text-muted-foreground">
                Document investigation techniques, publish OSINT methodologies,
                and share knowledge about threat intelligence and cybersecurity.
              </p>

              <Link href="/dashboard/blogs">
                <Button variant="outline">
                  View Blogs
                  <ArrowRight className="ml-2 size-4" />
                </Button>
              </Link>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <Workflow className="size-5" />
                </div>

                <div>
                  <CardTitle>Investigation Workflow</CardTitle>
                  <CardDescription>
                    A structured approach to OSINT research.
                  </CardDescription>
                </div>
              </div>
            </CardHeader>

            <CardContent>
              <div className="space-y-4">
                {[
                  {
                    number: "01",
                    title: "Create a case",
                    description: "Define the investigation and its objectives.",
                  },
                  {
                    number: "02",
                    title: "Collect evidence",
                    description:
                      "Store and organize relevant research materials.",
                  },
                  {
                    number: "03",
                    title: "Connect entities",
                    description:
                      "Associate people and other investigation data.",
                  },
                  {
                    number: "04",
                    title: "Document findings",
                    description: "Record observations and publish research.",
                  },
                ].map((step) => (
                  <div key={step.number} className="flex gap-3">
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md border text-xs font-semibold text-muted-foreground">
                      {step.number}
                    </div>

                    <div className="space-y-1">
                      <p className="text-sm font-medium">{step.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {step.description}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>

        {/* Footer */}
      </CardContent>
      <CardFooter>
        <div className="border-t pt-5">
          <p className="text-center text-xs text-muted-foreground">
            OSINT Engine · Investigation and Research Management Workspace
          </p>
        </div>
      </CardFooter>
    </Card>
  );
}

export default DashboardPage;
