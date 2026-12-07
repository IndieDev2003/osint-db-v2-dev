"use client";

import { Loader2 } from "lucide-react";
import dynamic from "next/dynamic";

const GraphView = dynamic(() => import("@/components/graph/GraphView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-[680px] items-center justify-center rounded-xl border bg-background">
      <Loader2 className="mr-2 size-5 animate-spin" />
      Initializing ELK.js graph engine...
    </div>
  ),
});

export default function GraphPageClient({ caseId }: { caseId: string }) {
  return <GraphView caseId={caseId} />;
}
