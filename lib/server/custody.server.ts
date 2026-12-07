"use server";

import "server-only";

import { ObjectId } from "mongodb";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import {
  type CustodyAction,
  type CustodyVerificationResult,
  computeCustodyEntryHash,
  type SerializedCustodyEntry,
  verifyCustodyChain,
} from "@/lib/custody-chain";
import { getSession } from "@/lib/server/user.server";

const AUDIT_COLLECTION = "auditLogs";

export async function recordCustodyEvent(params: {
  evidenceId: string;
  caseId: string;
  actorId: string;
  action: CustodyAction;
  fileHash?: string | null;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await ensureDatabaseIndexes();
    const collection = db.collection(AUDIT_COLLECTION);

    const lastEntry = await collection
      .find({ evidenceId: params.evidenceId })
      .sort({ sequence: -1 })
      .limit(1)
      .toArray();

    const prev = lastEntry[0];
    const sequence = prev ? Number(prev.sequence) + 1 : 1;
    const previousHash = prev ? String(prev.entryHash) : "GENESIS";
    const timestamp = new Date().toISOString();

    const logInput = {
      sequence,
      evidenceId: params.evidenceId,
      caseId: params.caseId,
      actorId: params.actorId,
      action: params.action,
      timestamp,
      fileHash: params.fileHash ?? null,
      previousHash,
      metadata: params.metadata ?? {},
    };

    const entryHash = computeCustodyEntryHash(logInput);

    await collection.insertOne({
      ...logInput,
      entryHash,
      createdAt: new Date(timestamp),
    });
  } catch (error) {
    console.error("Record custody event warning:", error);
  }
}

export async function getEvidenceCustodyLog(evidenceId: string): Promise<{
  success: boolean;
  entries: SerializedCustodyEntry[];
  verification: CustodyVerificationResult;
}> {
  try {
    const session = await getSession();
    if (!session?.user?.id || !ObjectId.isValid(evidenceId)) {
      return {
        success: false,
        entries: [],
        verification: { valid: true, checkedCount: 0 },
      };
    }

    const evidence = await db.collection("evidences").findOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    if (!evidence) {
      return {
        success: false,
        entries: [],
        verification: { valid: true, checkedCount: 0 },
      };
    }

    const docs = await db
      .collection(AUDIT_COLLECTION)
      .find({ evidenceId })
      .sort({ sequence: 1 })
      .toArray();

    const entries: SerializedCustodyEntry[] = docs.map((doc) => ({
      _id: doc._id.toString(),
      sequence: Number(doc.sequence ?? 0),
      evidenceId: String(doc.evidenceId ?? ""),
      caseId: String(doc.caseId ?? ""),
      actorId: String(doc.actorId ?? ""),
      action: doc.action as CustodyAction,
      timestamp: String(doc.timestamp ?? ""),
      fileHash: typeof doc.fileHash === "string" ? doc.fileHash : null,
      previousHash: String(doc.previousHash ?? ""),
      entryHash: String(doc.entryHash ?? ""),
      metadata:
        doc.metadata && typeof doc.metadata === "object"
          ? (doc.metadata as Record<string, unknown>)
          : {},
    }));

    return {
      success: true,
      entries,
      verification: verifyCustodyChain(entries),
    };
  } catch (error) {
    console.error("Get custody log error:", error);
    return {
      success: false,
      entries: [],
      verification: {
        valid: false,
        checkedCount: 0,
        reason: "Failed to verify.",
      },
    };
  }
}
