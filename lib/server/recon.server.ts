"use server";

import "server-only";

import { createHash } from "node:crypto";
import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import { recordCustodyEvent } from "@/lib/server/custody.server";
import { getSession } from "@/lib/server/user.server";

const saveToInvestigationSchema = z.object({
  caseId: z.string().optional(),
  newCaseTitle: z.string().trim().max(200).optional(),
  saveAs: z.enum(["evidence", "recon", "entity", "ioc"]),
  toolSlug: z.string().trim().min(1).max(80),
  toolName: z.string().trim().min(1).max(150),
  target: z.string().trim().min(1).max(2048),
  summary: z.string().trim().max(1000),
  resultData: z.record(z.string(), z.unknown()),
  entityType: z
    .enum([
      "domain",
      "ip_address",
      "email",
      "phone",
      "username",
      "website",
      "crypto_wallet",
      "file_hash",
      "organization",
      "custom",
    ])
    .optional(),
  iocType: z.enum(["ip", "domain", "url", "hash", "email", "cve"]).optional(),
  iocSeverity: z.enum(["low", "medium", "high", "critical"]).optional(),
});

export type SaveToInvestigationInput = z.infer<
  typeof saveToInvestigationSchema
>;

export async function saveToolResultToInvestigation(
  rawInput: SaveToInvestigationInput,
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = saveToInvestigationSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid save payload.",
      };
    }

    const input = parsed.data;
    await ensureDatabaseIndexes();

    let resolvedCaseId = input.caseId?.trim() || "";
    const now = new Date();

    if (!resolvedCaseId) {
      if (!input.newCaseTitle) {
        return {
          success: false,
          message: "Select an existing case or provide a new case title.",
        };
      }

      const newCaseRes = await db.collection("cases").insertOne({
        title: input.newCaseTitle,
        status: "open",
        priority: "medium",
        tags: ["osint-tool", input.toolSlug],
        purpose: `Investigation created from ${input.toolName} on ${input.target}`,
        description: input.summary,
        creatorId: session.user.id,
        createdAt: now,
        updatedAt: now,
      });

      resolvedCaseId = newCaseRes.insertedId.toString();
    } else {
      if (!ObjectId.isValid(resolvedCaseId)) {
        return { success: false, message: "Invalid Case ID." };
      }

      const ownedCase = await db.collection("cases").findOne({
        _id: new ObjectId(resolvedCaseId),
        creatorId: session.user.id,
      });

      if (!ownedCase) {
        return {
          success: false,
          message: "Case not found or you do not have permission.",
        };
      }
    }

    // Always preserve reconnaissance provenance record
    const reconInsert = await db.collection("reconResults").insertOne({
      caseId: resolvedCaseId,
      userId: session.user.id,
      toolSlug: input.toolSlug,
      toolName: input.toolName,
      target: input.target,
      summary: input.summary,
      data: input.resultData,
      collectedAt: now,
      createdAt: now,
    });

    if (input.saveAs === "evidence") {
      const canonicalSnapshot = JSON.stringify({
        toolSlug: input.toolSlug,
        target: input.target,
        data: input.resultData,
      });
      const snapshotHash = createHash("sha256")
        .update(canonicalSnapshot)
        .digest("hex");

      const evidenceRes = await db.collection("evidences").insertOne({
        caseId: resolvedCaseId,
        title: `${input.toolName}: ${input.target}`.slice(0, 200),
        description: `${input.summary}\n\n--- Reconnaissance Snapshot ---\n${JSON.stringify(input.resultData, null, 2).slice(0, 9000)}`,
        type: "other",
        source: input.toolName,
        sourceUrl: /^https?:\/\//i.test(input.target) ? input.target : "",
        fileHash: snapshotHash,
        status: "unverified",
        tags: ["osint-recon", input.toolSlug],
        attachment: null,
        createdBy: session.user.id,
        createdAt: now,
        updatedAt: now,
      });

      const evidenceId = evidenceRes.insertedId.toString();
      await recordCustodyEvent({
        evidenceId,
        caseId: resolvedCaseId,
        actorId: session.user.id,
        action: "created",
        fileHash: snapshotHash,
        metadata: {
          origin: "osint_tool",
          toolSlug: input.toolSlug,
          reconResultId: reconInsert.insertedId.toString(),
        },
      });
    } else if (input.saveAs === "entity") {
      const inferredType =
        input.entityType ??
        (input.toolSlug.includes("ip")
          ? "ip_address"
          : input.toolSlug.includes("email")
            ? "email"
            : input.toolSlug.includes("username")
              ? "username"
              : input.toolSlug.includes("phone")
                ? "phone"
                : input.toolSlug.includes("crypto")
                  ? "crypto_wallet"
                  : input.toolSlug.includes("url") ||
                      input.toolSlug.includes("http") ||
                      input.toolSlug.includes("website")
                    ? "website"
                    : "domain");

      await db.collection("entities").insertOne({
        name: input.target.slice(0, 200),
        value: input.target,
        type: inferredType,
        description: input.summary,
        attributes: {
          sourceTool: input.toolSlug,
          reconSnapshot: input.resultData,
        },
        tags: ["osint-tool", input.toolSlug],
        confidence: "medium",
        verificationStatus: "unverified",
        caseIds: [resolvedCaseId],
        createdBy: session.user.id,
        createdAt: now,
        updatedAt: now,
      });
    } else if (input.saveAs === "ioc") {
      const inferredIocType =
        input.iocType ??
        (input.toolSlug.includes("ip")
          ? "ip"
          : input.toolSlug.includes("email")
            ? "email"
            : input.toolSlug.includes("hash")
              ? "hash"
              : input.toolSlug.includes("url")
                ? "url"
                : "domain");

      await db.collection("iocs").insertOne({
        type: inferredIocType,
        value: input.target,
        severity: input.iocSeverity ?? "medium",
        confidence: "medium",
        status: "active",
        tlp: "TLP:AMBER",
        source: input.toolName,
        notes: input.summary,
        tags: [input.toolSlug],
        caseId: resolvedCaseId,
        createdBy: session.user.id,
        createdAt: now,
        updatedAt: now,
      });
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/cases");
    revalidatePath(`/dashboard/cases/${resolvedCaseId}`);
    revalidatePath("/dashboard/entities");
    revalidatePath("/dashboard/iocs");

    return {
      success: true,
      message: `Saved ${input.saveAs} to investigation.`,
      caseId: resolvedCaseId,
    };
  } catch (error) {
    console.error("Save tool result error:", error);
    return {
      success: false,
      message: "Failed to save tool result to investigation.",
    };
  }
}

export async function getRecentToolExecutions(limit = 12) {
  const session = await getSession();
  if (!session?.user?.id) {
    return [];
  }

  const docs = await db
    .collection("toolExecutions")
    .find({ userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(limit)
    .toArray();

  return docs.map((doc) => ({
    _id: doc._id.toString(),
    toolId: String(doc.toolId ?? ""),
    toolName: String(doc.toolName ?? ""),
    category: String(doc.category ?? ""),
    input: String(doc.input ?? ""),
    status: String(doc.status ?? "success"),
    summary: String(doc.summary ?? ""),
    durationMs: Number(doc.durationMs ?? 0),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));
}

export async function getCaseReconResults(caseId: string) {
  const session = await getSession();
  if (!session?.user?.id || !ObjectId.isValid(caseId)) {
    return [];
  }

  const docs = await db
    .collection("reconResults")
    .find({ caseId, userId: session.user.id })
    .sort({ createdAt: -1 })
    .limit(30)
    .toArray();

  return docs.map((doc) => ({
    _id: doc._id.toString(),
    toolSlug: String(doc.toolSlug ?? ""),
    toolName: String(doc.toolName ?? ""),
    target: String(doc.target ?? ""),
    summary: String(doc.summary ?? ""),
    collectedAt: doc.collectedAt ? new Date(doc.collectedAt).toISOString() : "",
  }));
}
