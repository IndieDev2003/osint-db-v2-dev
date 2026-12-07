import { createHash } from "node:crypto";

export type CustodyAction =
  | "created"
  | "uploaded"
  | "accessed"
  | "downloaded"
  | "verified"
  | "status_changed"
  | "metadata_updated"
  | "deleted";

export interface CustodyLogInput {
  sequence: number;
  evidenceId: string;
  caseId: string;
  actorId: string;
  action: CustodyAction;
  timestamp: string;
  fileHash: string | null;
  previousHash: string;
  metadata?: Record<string, unknown>;
}

export interface SerializedCustodyEntry extends CustodyLogInput {
  _id: string;
  entryHash: string;
}

export function computeCustodyEntryHash(entry: CustodyLogInput): string {
  const canonical = JSON.stringify({
    sequence: entry.sequence,
    evidenceId: entry.evidenceId,
    caseId: entry.caseId,
    actorId: entry.actorId,
    action: entry.action,
    timestamp: entry.timestamp,
    fileHash: entry.fileHash ?? null,
    previousHash: entry.previousHash,
    metadata: entry.metadata ?? {},
  });

  return createHash("sha256").update(canonical).digest("hex");
}

export interface CustodyVerificationResult {
  valid: boolean;
  checkedCount: number;
  brokenAtSequence?: number;
  reason?: string;
}

export function verifyCustodyChain(
  entries: SerializedCustodyEntry[],
): CustodyVerificationResult {
  if (entries.length === 0) {
    return { valid: true, checkedCount: 0 };
  }

  const ordered = [...entries].sort((a, b) => a.sequence - b.sequence);
  let expectedPreviousHash = "GENESIS";

  for (const entry of ordered) {
    if (entry.previousHash !== expectedPreviousHash) {
      return {
        valid: false,
        checkedCount: ordered.length,
        brokenAtSequence: entry.sequence,
        reason: `Previous hash mismatch at sequence ${entry.sequence}.`,
      };
    }

    const recomputed = computeCustodyEntryHash({
      sequence: entry.sequence,
      evidenceId: entry.evidenceId,
      caseId: entry.caseId,
      actorId: entry.actorId,
      action: entry.action,
      timestamp: entry.timestamp,
      fileHash: entry.fileHash,
      previousHash: entry.previousHash,
      metadata: entry.metadata,
    });

    if (recomputed !== entry.entryHash) {
      return {
        valid: false,
        checkedCount: ordered.length,
        brokenAtSequence: entry.sequence,
        reason: `Entry hash mismatch at sequence ${entry.sequence}.`,
      };
    }

    expectedPreviousHash = entry.entryHash;
  }

  return { valid: true, checkedCount: ordered.length };
}
