
"use client";

import { useQuery } from "@tanstack/react-query";
import { getCaseGraph } from "@/lib/server/graph.server";

export function useCaseGraph(caseId: string) {
    return useQuery({
        queryKey: ["case-graph", caseId],

        queryFn: async () => {
            const result = await getCaseGraph(caseId);

            if (!result.success || !result.data) {
                throw new Error(
                    result.message || "Unable to load graph"
                );
            }

            return result.data;
        },

        enabled: Boolean(caseId),
        staleTime: 30_000,
        refetchOnWindowFocus: true,
    });
}
