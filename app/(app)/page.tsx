import {
  ArrowRight,
  ArrowUpRight,
  BookOpen,
  ChartNoAxesCombined,
  Database,
  FileSearch,
  Fingerprint,
  Layers3,
  Lock,
  Network,
  Radar,
  ScanSearch,
  Shield,
} from "lucide-react";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";

const features = [
  {
    icon: FileSearch,
    title: "Investigation Management",
    description:
      "Create and manage investigations, organize cases, and keep intelligence in one centralized workspace.",
  },
  {
    icon: Fingerprint,
    title: "Entity Intelligence",
    description:
      "Organize people, organizations, domains, IP addresses, and other entities associated with investigations.",
  },
  {
    icon: Network,
    title: "Relationship Mapping",
    description:
      "Connect entities and uncover relationships through structured intelligence and link analysis.",
  },
  {
    icon: Database,
    title: "Evidence Management",
    description:
      "Collect, organize, and preserve digital evidence, documents, images, and investigation sources.",
  },
  {
    icon: Radar,
    title: "Reconnaissance",
    description:
      "Explore domains, IP addresses, DNS records, technologies, and publicly available information.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Intelligence Reports",
    description:
      "Turn collected information into structured findings, investigation timelines, and reports.",
  },
];

const workflow = [
  {
    number: "01",
    title: "Create a case",
    description: "Start an investigation and define its objectives and scope.",
    icon: Layers3,
  },
  {
    number: "02",
    title: "Collect intelligence",
    description:
      "Gather evidence, discover entities, and organize information.",
    icon: ScanSearch,
  },
  {
    number: "03",
    title: "Analyze connections",
    description:
      "Connect findings, identify patterns, and uncover relationships.",
    icon: Network,
  },
  {
    number: "04",
    title: "Generate findings",
    description: "Transform discoveries into structured intelligence reports.",
    icon: ChartNoAxesCombined,
  },
];

export default function Home() {
  return (
    <main className="min-h-screen overflow-hidden bg-background">
      {/* Hero */}
      <section className="relative isolate border-b">
        <div className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top,theme(colors.primary.DEFAULT/12),transparent_60%)]" />

        <div className="mx-auto grid max-w-7xl items-center gap-16 px-5 py-24 lg:grid-cols-2 lg:px-8 lg:py-36">
          <div>
            <Badge
              variant="outline"
              className="mb-7 gap-2 rounded-full px-3 py-1.5"
            >
              <span className="size-1.5 rounded-full bg-emerald-500" />
              Open Source Intelligence Platform
            </Badge>

            <h1 className="max-w-2xl text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl lg:leading-[1.12]">
              Turn digital traces into{" "}
              <span className="text-primary">actionable intelligence.</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-8 text-muted-foreground sm:text-lg">
              A centralized workspace to manage investigations, collect digital
              evidence, discover relationships, and transform publicly available
              information into meaningful intelligence.
            </p>

            <div className="mt-9 flex flex-wrap gap-3">
              <Button size="lg">
                <Link href="/register">
                  Start Investigating
                  <ArrowRight className="ml-2 size-4" />
                </Link>
              </Button>

              <Button size="lg" variant="outline">
                <Link href="/blogs">
                  Explore Research
                  <BookOpen className="ml-2 size-4" />
                </Link>
              </Button>
            </div>

            <div className="mt-10 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground">
              <span className="flex items-center gap-2">
                <Lock className="size-3.5" />
                Organized investigations
              </span>
              <span className="flex items-center gap-2">
                <Database className="size-3.5" />
                Centralized evidence
              </span>
              <span className="flex items-center gap-2">
                <Network className="size-3.5" />
                Connected intelligence
              </span>
            </div>
          </div>

          {/* Intelligence dashboard illustration */}
          <div className="relative">
            <div className="absolute -inset-6 -z-10 rounded-full bg-primary/10 blur-3xl" />

            <Card className="overflow-hidden border-border/70 bg-card/90 shadow-2xl">
              <div className="flex items-center justify-between border-b p-4">
                <div className="flex items-center gap-2">
                  <Shield className="size-5 text-primary" />
                  <span className="text-sm font-semibold">
                    Intelligence Workspace
                  </span>
                </div>
                <Badge variant="secondary">Investigation</Badge>
              </div>

              <CardContent className="space-y-5 p-5">
                <div>
                  <p className="text-xs text-muted-foreground">
                    ACTIVE INVESTIGATION
                  </p>
                  <h3 className="mt-2 text-xl font-semibold">
                    Digital Footprint Analysis
                  </h3>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Case ID: OSINT-2026-001
                  </p>
                </div>

                <Separator />

                <div className="grid grid-cols-2 gap-3">
                  {[
                    { label: "Entities", value: "24", icon: Fingerprint },
                    { label: "Evidence", value: "38", icon: Database },
                    { label: "Connections", value: "16", icon: Network },
                    { label: "Sources", value: "12", icon: Radar },
                  ].map((item) => (
                    <div
                      key={item.label}
                      className="rounded-xl border bg-muted/30 p-4"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-muted-foreground">
                          {item.label}
                        </span>
                        <item.icon className="size-4 text-primary" />
                      </div>
                      <p className="mt-3 text-2xl font-bold tabular-nums">
                        {item.value}
                      </p>
                    </div>
                  ))}
                </div>

                <Separator />

                <div>
                  <div className="mb-4 flex items-center justify-between">
                    <span className="text-sm font-medium">
                      Investigation Overview
                    </span>
                    <Badge variant="outline">Demo</Badge>
                  </div>

                  <div className="flex items-center justify-center py-4">
                    <div className="relative flex size-56 items-center justify-center">
                      <div className="absolute size-36 rounded-full border border-primary/30" />
                      <div className="absolute size-24 rounded-full border border-dashed border-primary/40" />

                      <div className="absolute left-2 top-10 rounded-lg border bg-background p-2">
                        <Fingerprint className="size-5 text-primary" />
                      </div>

                      <div className="absolute right-2 top-10 rounded-lg border bg-background p-2">
                        <GlobeIcon />
                      </div>

                      <div className="absolute bottom-5 left-5 rounded-lg border bg-background p-2">
                        <Database className="size-5 text-primary" />
                      </div>

                      <div className="absolute bottom-5 right-5 rounded-lg border bg-background p-2">
                        <FileSearch className="size-5 text-primary" />
                      </div>

                      <div className="relative z-10 flex size-16 items-center justify-center rounded-2xl bg-primary text-primary-foreground shadow-lg">
                        <Shield className="size-8" />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="rounded-lg border bg-muted/30 p-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="size-2 rounded-full bg-emerald-500" />
                    Centralized intelligence workspace
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="mx-auto mb-14 max-w-2xl text-center">
          <Badge variant="outline">Platform capabilities</Badge>
          <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
            Everything you need to investigate
          </h2>
          <p className="mt-4 leading-7 text-muted-foreground">
            Powerful tools and organized workflows to simplify the entire
            intelligence investigation lifecycle.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((feature) => (
            <Card
              key={feature.title}
              className="group transition-colors hover:border-primary/50"
            >
              <CardContent className="p-6">
                <div className="mb-5 flex size-11 items-center justify-center rounded-xl bg-primary/10 text-primary">
                  <feature.icon className="size-5" />
                </div>

                <h3 className="text-lg font-semibold">{feature.title}</h3>
                <p className="mt-3 text-sm leading-7 text-muted-foreground">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      {/* Workflow */}
      <section id="workflow" className="border-y bg-muted/20">
        <div className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
          <div className="mx-auto mb-14 max-w-2xl text-center">
            <Badge variant="outline">How it works</Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight sm:text-4xl">
              From discovery to intelligence
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              A structured process to organize information and turn your
              findings into meaningful intelligence.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {workflow.map((step) => (
              <Card key={step.number} className="bg-background">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-bold text-primary/30">
                      {step.number}
                    </span>
                    <step.icon className="size-6 text-primary" />
                  </div>
                  <h3 className="mt-7 font-semibold">{step.title}</h3>
                  <p className="mt-3 text-sm leading-7 text-muted-foreground">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Research */}
      <section className="mx-auto max-w-7xl px-5 py-24 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-8 rounded-2xl border bg-card p-8 sm:p-12 md:flex-row md:items-center">
          <div className="max-w-xl">
            <Badge variant="outline">Knowledge & Research</Badge>
            <h2 className="mt-5 text-3xl font-bold tracking-tight">
              Intelligence is better when shared.
            </h2>
            <p className="mt-4 leading-7 text-muted-foreground">
              Explore research, technical articles, OSINT methodologies, and
              cybersecurity insights from the research community.
            </p>
          </div>

          <Button size="lg" variant="outline">
            <Link href="/blogs">
              Explore Blogs
              <ArrowUpRight className="ml-2 size-4" />
            </Link>
          </Button>
        </div>
      </section>

      {/* CTA */}
      <section className="border-t">
        <div className="mx-auto max-w-7xl px-5 py-24 text-center lg:px-8">
          <div className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-primary/10 text-primary">
            <Shield className="size-7" />
          </div>

          <h2 className="mt-7 text-3xl font-bold tracking-tight sm:text-4xl">
            Start building your intelligence workspace.
          </h2>

          <p className="mx-auto mt-4 max-w-xl leading-7 text-muted-foreground">
            Organize your investigations, connect your findings, and bring your
            OSINT workflow into one place.
          </p>

          <div className="mt-8 flex justify-center gap-3">
            <Button size="lg">
              <Link href="/register">
                Create Your Account
                <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>

            <Button size="lg" variant="outline">
              <Link href="/login">Sign In</Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 px-5 py-8 text-sm text-muted-foreground sm:flex-row lg:px-8">
          <Link
            href="/"
            className="flex items-center gap-2 font-semibold text-foreground"
          >
            <Shield className="size-4 text-primary" />
            OSINT Engine
          </Link>

          <p>© {new Date().getFullYear()} OSINT Engine. All rights reserved.</p>

          <Link
            href="/blogs"
            className="transition-colors hover:text-foreground"
          >
            Research & Blogs
          </Link>
        </div>
      </footer>
    </main>
  );
}

function GlobeIcon() {
  return <Radar className="size-5 text-primary" />;
}
