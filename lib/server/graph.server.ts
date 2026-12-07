"use server";

import { getCaseById } from "@/lib/server/cases.server";
import {
  getUserEntities,
  getUserRelationships,
} from "@/lib/server/entities.server";
import { getPersonsByCaseId } from "@/lib/server/persons.server";
import { getEvidencebyCaseId } from "./evidences.server";

export async function getCaseGraph(caseId: string) {
  try {
    const [
      caseResult,
      personResult,
      evidenceResult,
      entitiesResult,
      relationshipsResult,
    ] = await Promise.all([
      getCaseById(caseId),
      getPersonsByCaseId(caseId),
      getEvidencebyCaseId({ caseId }),
      getUserEntities(caseId),
      getUserRelationships(caseId),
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

    const normalizedEvidences = (evidenceResult.evidences ?? []).map((ev) => ({
      _id: String(ev._id ?? ""),
      caseId: String(ev.caseId ?? caseId),
      personId:
        typeof ev.personId === "string"
          ? ev.personId
          : Array.isArray(ev.personId)
            ? (ev.personId.find((id): id is string => typeof id === "string") ??
              null)
            : null,
      personIds: Array.isArray(ev.personIds) ? ev.personIds : [],
      title: String(ev.title ?? ""),
      description: String(ev.description ?? ""),
      type: (ev.type ?? "other") as
        | "document"
        | "image"
        | "video"
        | "url"
        | "other",
      source: String(ev.source ?? ""),
      sourceUrl: String(ev.sourceUrl ?? ""),
      fileUrl: ev.fileUrl ? String(ev.fileUrl) : null,
      fileHash: ev.fileHash ? String(ev.fileHash) : null,
      mimeType: ev.mimeType ? String(ev.mimeType) : null,
      fileSize: typeof ev.fileSize === "number" ? ev.fileSize : null,
      attachment: ev.attachment ?? null,
      status: (ev.status ?? "unverified") as
        | "verified"
        | "unverified"
        | "under_review",
      tags: Array.isArray(ev.tags) ? ev.tags : [],
      createdBy: String(ev.createdBy ?? ""),
      createdAt: String(ev.createdAt ?? ""),
      updatedAt: String(ev.updatedAt ?? ""),
    }));

    return {
      success: true,
      message: "Graph fetched successfully",
      data: {
        case: caseResult.data,
        persons: personResult.persons ?? [],
        evidences: normalizedEvidences,
        entities: entitiesResult.entities ?? [],
        relationships: relationshipsResult.relationships ?? [],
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
