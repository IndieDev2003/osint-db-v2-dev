import { ArrowLeft } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import ToolRunner from "@/components/tools/ToolRunner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { getRelatedTools, getToolBySlug } from "@/lib/osint/registry";
import { getUserCases } from "@/lib/server/cases.server";

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ q?: string }>;
};

export const dynamic = "force-dynamic";

export default async function DashboardToolDetailPage({
  params,
  searchParams,
}: Props) {
  const { slug } = await params;
  const { q } = await searchParams;
  const tool = getToolBySlug(slug);

  if (!tool) return notFound();

  const casesRes = await getUserCases();
  const cases = (casesRes.data ?? []).map((c) => ({
    _id: c._id,
    title: c.title,
  }));
  const related = getRelatedTools(slug);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <Link href="/dashboard/tools">
          <Button variant="outline" size="sm">
            <ArrowLeft className="mr-1.5 size-4" />
            All OSINT Tools
          </Button>
        </Link>
        <Link
          href={`/tools/${tool.slug}`}
          className="text-xs text-muted-foreground hover:underline"
        >
          View public tool page
        </Link>
      </div>

      <ToolRunner
        slug={tool.slug}
        initialTarget={typeof q === "string" ? q : ""}
        allowSaveToInvestigation
        cases={cases}
      />

      {related.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Related OSINT Tools</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {related.map((item) => (
              <Link key={item.slug} href={`/dashboard/tools/${item.slug}`}>
                <Button variant="outline" size="sm">
                  {item.shortName}
                </Button>
              </Link>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
