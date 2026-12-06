
"use server";

import { getCaseById } from "@/lib/server/cases.server";
import { getPersonsByCaseId } from "@/lib/server/persons.server";
import { getEvidencebyCaseId } from "./evidences.server";


export async function getCaseGraph(caseId: string) {
    try {
        const [caseResult, personResult, evidenceResult] =
            await Promise.all([
                getCaseById(caseId),
                getPersonsByCaseId(caseId),
                getEvidencebyCaseId({ caseId }),
            ]);

        if (!caseResult?.success || !caseResult?.data) {
            return {
                success: false,
                message: "Case not found",
                data: null,
            };
        }

        if (!personResult?.success || !evidenceResult?.success) {
            return {
                success: false,
                message: "Failed to fetch graph data",
                data: null,
            };
        }

        return {
            success: true,
            message: "Graph fetched successfully",
            data: {
                case: caseResult.data,
                persons: personResult.persons ?? [],
                evidences: evidenceResult.evidences ?? [],
            },
        };
    } catch (error) {
        console.error("getCaseGraph error:", error);

        return {
            success: false,
            message: "Failed to generate investigation graph",
            data: null,
        };
    }
}
