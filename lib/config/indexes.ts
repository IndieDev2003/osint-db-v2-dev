import "server-only";

import { db } from "@/lib/config/db";

let indexPromise: Promise<void> | null = null;

async function createIndexesInternal() {
  await Promise.allSettled([
    db.collection("cases").createIndex({ creatorId: 1, createdAt: -1 }),
    db.collection("evidences").createIndex({ caseId: 1, createdBy: 1 }),
    db.collection("evidences").createIndex({ fileHash: 1 }, { sparse: true }),
    db.collection("entities").createIndex({ createdBy: 1, type: 1, value: 1 }),
    db.collection("entities").createIndex({ createdBy: 1, caseIds: 1 }),
    db
      .collection("relationships")
      .createIndex({ caseId: 1, sourceEntityId: 1, targetEntityId: 1 }),
    db.collection("iocs").createIndex({ createdBy: 1, type: 1, value: 1 }),
    db.collection("timelineEvents").createIndex({ caseId: 1, occurredAt: -1 }),
    db.collection("toolExecutions").createIndex({ userId: 1, createdAt: -1 }),
    db.collection("reconResults").createIndex({ caseId: 1, createdAt: -1 }),
    db
      .collection("auditLogs")
      .createIndex({ evidenceId: 1, sequence: 1 }, { unique: true }),
    db.collection("blogs").createIndex({ slug: 1 }, { unique: true }),
    db.collection("blogs").createIndex({ status: 1, publishedAt: -1 }),
  ]);
}

export async function ensureDatabaseIndexes(): Promise<void> {
  if (!indexPromise) {
    indexPromise = createIndexesInternal().catch((error) => {
      console.error("Database index creation warning:", error);
      indexPromise = null;
    });
  }
  return indexPromise;
}
