"use server";

import { randomUUID } from "node:crypto";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { type Document, ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { db } from "./../config/db";
import { recordCustodyEvent } from "./custody.server";
import { getR2BucketName, getR2Client } from "./r2.server";
import { getSession } from "./user.server";

/* =========================================
   TYPES
========================================= */

type EvidenceAttachment = {
  key: string;
  fileName: string;
  contentType: string;
  size: number;
};

type EvidencePayload = {
  title: string;
  description: string;
  type: "document" | "image" | "video" | "url" | "other";
  source: string;
  sourceUrl: string;
  status: "verified" | "unverified" | "under_review";
  tags: string[];
  fileHash?: string | null;
  attachment?: EvidenceAttachment | null;
};

type AddEvidenceProps = {
  caseId: string;
  personId?: string | string[];
  payload: EvidencePayload;
};

/* =========================================
   CONSTANTS
========================================= */

const MAX_EVIDENCE_FILE_SIZE = 100 * 1024 * 1024; // 100 MB

const ALLOWED_EVIDENCE_TYPES = [
  "document",
  "image",
  "video",
  "url",
  "other",
] as const;

const ALLOWED_EVIDENCE_STATUSES = [
  "verified",
  "unverified",
  "under_review",
] as const;

const EVIDENCE_COLLECTION = "evidences";

/* =========================================
   HELPERS
========================================= */

function isValidObjectId(id: string): boolean {
  return typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
}

function serializeDate(value: unknown): string | null {
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value.toISOString();
  }

  if (typeof value === "string" || typeof value === "number") {
    const date = new Date(value);

    if (!Number.isNaN(date.getTime())) {
      return date.toISOString();
    }
  }

  return null;
}

function serializeId(value: unknown): string | null {
  if (value === null || value === undefined) {
    return null;
  }

  return value instanceof ObjectId ? value.toHexString() : String(value);
}

function sanitizeFileName(fileName: string): string {
  const originalName = fileName.split(/[\\/]/).pop() || "evidence";

  return (
    originalName.replace(/[^a-zA-Z0-9._-]/g, "_").slice(0, 120) || "evidence"
  );
}

function isValidContentType(contentType: string): boolean {
  return /^[a-zA-Z0-9!#$&^_.+-]+\/[a-zA-Z0-9!#$&^_.+-]+$/.test(contentType);
}

function normalizePersonIds(evidence: Document): string[] {
  const fromArray = Array.isArray(evidence.personIds)
    ? evidence.personIds
        .map(serializeId)
        .filter((id): id is string => Boolean(id))
    : [];

  if (fromArray.length > 0) {
    return fromArray;
  }

  if (Array.isArray(evidence.personId)) {
    return evidence.personId
      .map(serializeId)
      .filter((id): id is string => Boolean(id));
  }

  const single = serializeId(evidence.personId);
  return single ? [single] : [];
}

function serializeEvidence(evidence: Document) {
  return {
    _id: serializeId(evidence._id),

    caseId: serializeId(evidence.caseId),

    personId: Array.isArray(evidence.personId)
      ? evidence.personId.map(serializeId)
      : serializeId(evidence.personId),

    personIds: normalizePersonIds(evidence),

    title: evidence.title ?? "",
    description: evidence.description ?? "",

    type: evidence.type ?? "other",

    source: evidence.source ?? "",
    sourceUrl: evidence.sourceUrl ?? "",

    fileUrl: evidence.fileUrl ?? null,
    fileHash: evidence.fileHash ?? null,
    mimeType: evidence.mimeType ?? null,
    fileSize: evidence.fileSize ?? null,

    attachment: evidence.attachment
      ? {
          key: String(evidence.attachment.key ?? ""),
          fileName: String(evidence.attachment.fileName ?? ""),
          contentType: String(evidence.attachment.contentType ?? ""),
          size: Number(evidence.attachment.size ?? 0),
        }
      : null,

    status: evidence.status ?? "unverified",

    tags: Array.isArray(evidence.tags)
      ? evidence.tags.filter(
          (tag: unknown): tag is string => typeof tag === "string",
        )
      : [],

    createdBy: String(evidence.createdBy ?? ""),

    createdAt: serializeDate(evidence.createdAt),
    updatedAt: serializeDate(evidence.updatedAt),
  };
}

/* =========================================
   CREATE R2 UPLOAD URL
========================================= */

export async function createEvidenceUploadUrl({
  caseId,
  fileName,
  contentType,
  fileSize,
}: {
  caseId: string;
  fileName: string;
  contentType: string;
  fileSize: number;
}) {
  try {
    // 1. Authentication
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
      };
    }

    // 2. Validate case ID & ownership
    if (!isValidObjectId(caseId)) {
      return {
        success: false,
        message: "Invalid Case ID",
      };
    }

    const ownedCase = await db.collection("cases").findOne({
      _id: new ObjectId(caseId),
      creatorId: session.user.id,
    });

    if (!ownedCase) {
      return {
        success: false,
        message: "Case not found or you are not authorized",
      };
    }

    // 3. Validate file name
    if (
      typeof fileName !== "string" ||
      !fileName.trim() ||
      fileName.length > 255
    ) {
      return {
        success: false,
        message: "Invalid file name",
      };
    }

    // 4. Validate file size
    if (
      !Number.isSafeInteger(fileSize) ||
      fileSize <= 0 ||
      fileSize > MAX_EVIDENCE_FILE_SIZE
    ) {
      return {
        success: false,
        message: "File size must be between 1 byte and 100 MB",
      };
    }

    // 5. Normalize content type
    const safeContentType =
      typeof contentType === "string" &&
      contentType.length <= 150 &&
      isValidContentType(contentType)
        ? contentType
        : "application/octet-stream";

    // 6. Sanitize filename
    const safeFileName = sanitizeFileName(fileName);

    // 7. Generate unique object key
    const key = `cases/${caseId}/evidence/${randomUUID()}-${safeFileName}`;

    // 8. Generate presigned PUT URL
    const command = new PutObjectCommand({
      Bucket: getR2BucketName(),
      Key: key,
      ContentType: safeContentType,
    });

    const uploadUrl = await getSignedUrl(getR2Client(), command, {
      expiresIn: 300,
    });

    return {
      success: true,
      message: "Upload URL generated successfully",
      uploadUrl,
      key,
      contentType: safeContentType,
    };
  } catch (error) {
    console.error("Create R2 Upload URL Error:", error);

    return {
      success: false,
      message: "Failed to generate upload URL",
    };
  }
}

/* =========================================
   ADD EVIDENCE
========================================= */

export async function addEvidenceWithCaseId({
  caseId,
  personId,
  payload,
}: AddEvidenceProps) {
  let uploadedObjectKey: string | null = null;

  try {
    // 1. Authentication
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
      };
    }

    // 2. Validate case ID & ownership
    if (!isValidObjectId(caseId)) {
      return {
        success: false,
        message: "Invalid Case ID",
      };
    }

    const ownedCase = await db.collection("cases").findOne({
      _id: new ObjectId(caseId),
      creatorId: session.user.id,
    });

    if (!ownedCase) {
      return {
        success: false,
        message: "Case not found or you are not authorized",
      };
    }

    // 3. Validate payload
    if (
      !payload ||
      typeof payload !== "object" ||
      typeof payload.title !== "string" ||
      !payload.title.trim()
    ) {
      return {
        success: false,
        message: "Evidence title is required",
      };
    }

    if (
      !ALLOWED_EVIDENCE_TYPES.includes(payload.type) ||
      !ALLOWED_EVIDENCE_STATUSES.includes(payload.status)
    ) {
      return {
        success: false,
        message: "Invalid evidence type or status",
      };
    }

    if (
      typeof payload.description !== "string" ||
      typeof payload.source !== "string" ||
      typeof payload.sourceUrl !== "string" ||
      !Array.isArray(payload.tags) ||
      !payload.tags.every((tag) => typeof tag === "string")
    ) {
      return {
        success: false,
        message: "Invalid evidence payload",
      };
    }

    // 4. Validate field lengths
    if (
      payload.title.trim().length > 200 ||
      payload.description.length > 10000 ||
      payload.source.length > 300 ||
      payload.sourceUrl.length > 2048 ||
      payload.tags.length > 30
    ) {
      return {
        success: false,
        message: "Evidence data exceeds allowed limits",
      };
    }

    // 5. Validate source URL
    if (payload.sourceUrl.trim()) {
      try {
        const url = new URL(payload.sourceUrl.trim());

        if (!["http:", "https:"].includes(url.protocol)) {
          throw new Error("Invalid protocol");
        }
      } catch {
        return {
          success: false,
          message: "Invalid source URL",
        };
      }
    }

    // 6. Validate person ID
    if (personId !== undefined) {
      const personIds = Array.isArray(personId) ? personId : [personId];

      if (
        !personIds.every((id) => typeof id === "string" && id.trim().length > 0)
      ) {
        return {
          success: false,
          message: "Invalid person ID",
        };
      }
    }

    // 7. Validate R2 attachment
    let attachment: EvidenceAttachment | null = null;

    if (payload.attachment) {
      const file = payload.attachment;

      if (
        typeof file.key !== "string" ||
        typeof file.fileName !== "string" ||
        typeof file.contentType !== "string" ||
        !Number.isSafeInteger(file.size) ||
        file.size <= 0 ||
        file.size > MAX_EVIDENCE_FILE_SIZE
      ) {
        return {
          success: false,
          message: "Invalid attachment information",
        };
      }

      if (
        file.fileName.length > 255 ||
        file.contentType.length > 150 ||
        file.key.length > 1024
      ) {
        return {
          success: false,
          message: "Invalid attachment metadata",
        };
      }

      // Only accept keys generated for this case.
      const expectedPrefix = `cases/${caseId}/evidence/`;

      if (!file.key.startsWith(expectedPrefix) || file.key.includes("..")) {
        return {
          success: false,
          message: "Invalid R2 attachment key",
        };
      }

      uploadedObjectKey = file.key;

      // 8. Verify uploaded object in R2
      const head = await getR2Client().send(
        new HeadObjectCommand({
          Bucket: getR2BucketName(),
          Key: file.key,
        }),
      );

      if (head.ContentLength !== file.size) {
        throw new Error("Uploaded file size does not match");
      }

      if (head.ContentType && head.ContentType !== file.contentType) {
        throw new Error("Uploaded file content type does not match");
      }

      attachment = {
        key: file.key,
        fileName: file.fileName,
        contentType: file.contentType,
        size: file.size,
      };
    }

    const validatedHash =
      typeof payload.fileHash === "string" &&
      /^[a-fA-F0-9]{64}$/.test(payload.fileHash.trim())
        ? payload.fileHash.trim().toLowerCase()
        : null;

    // 9. Prepare evidence document
    const now = new Date();

    const evidence = {
      caseId,

      personId,

      title: payload.title.trim(),
      description: payload.description.trim(),

      type: payload.type,

      source: payload.source.trim(),
      sourceUrl: payload.sourceUrl.trim(),

      fileHash: validatedHash,
      mimeType: attachment?.contentType ?? null,
      fileSize: attachment?.size ?? null,

      status: payload.status,

      tags: [...new Set(payload.tags.map((tag) => tag.trim()).filter(Boolean))],

      attachment,

      createdBy: session.user.id,

      createdAt: now,
      updatedAt: now,
    };

    // 10. Insert into MongoDB
    const result = await db.collection(EVIDENCE_COLLECTION).insertOne(evidence);

    // MongoDB now references the uploaded object.
    uploadedObjectKey = null;

    const evidenceId = result.insertedId.toString();

    await recordCustodyEvent({
      evidenceId,
      caseId,
      actorId: session.user.id,
      action: "created",
      fileHash: validatedHash,
      metadata: {
        title: evidence.title,
        type: evidence.type,
        status: evidence.status,
      },
    });

    if (attachment) {
      await recordCustodyEvent({
        evidenceId,
        caseId,
        actorId: session.user.id,
        action: "uploaded",
        fileHash: validatedHash,
        metadata: {
          key: attachment.key,
          fileName: attachment.fileName,
          contentType: attachment.contentType,
          size: attachment.size,
        },
      });
    }

    return {
      success: true,
      message: "Evidence added successfully",
      evidenceId,
    };
  } catch (error) {
    console.error("Add Evidence Error:", error);

    // Clean up R2 file if database insertion failed.
    if (uploadedObjectKey) {
      try {
        await getR2Client().send(
          new DeleteObjectCommand({
            Bucket: getR2BucketName(),
            Key: uploadedObjectKey,
          }),
        );
      } catch (cleanupError) {
        console.error("R2 Cleanup Error:", cleanupError);
      }
    }

    return {
      success: false,
      message: "Failed to add evidence",
    };
  }
}

/* =========================================
   GET EVIDENCE BY PERSON ID
========================================= */

export async function getEvidenceByPersonId({
  personId,
}: {
  personId: string;
}) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized Access",
        code: 401,
      };
    }

    if (typeof personId !== "string" || !personId.trim()) {
      return {
        success: false,
        message: "Invalid Person ID",
        code: 400,
      };
    }

    const personObjectId = isValidObjectId(personId)
      ? new ObjectId(personId)
      : null;

    const evidencesList = await db
      .collection(EVIDENCE_COLLECTION)
      .find({
        createdBy: session.user.id,
        $or: personObjectId
          ? [
              { personId },
              { personId: personObjectId },
              { personIds: personId },
              { personIds: personObjectId },
            ]
          : [{ personId }, { personIds: personId }],
      })
      .toArray();

    return {
      success: true,
      evidences: evidencesList.map(serializeEvidence),
      message: "Evidence fetched successfully",
    };
  } catch (error) {
    console.error("Get Evidence By Person Error:", error);

    return {
      success: false,
      message: "Internal Server Error",
      code: 500,
    };
  }
}

/* =========================================
   GET EVIDENCE BY CASE ID
========================================= */

export async function getEvidencebyCaseId({ caseId }: { caseId: string }) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized Request",
        code: 401,
      };
    }

    if (!isValidObjectId(caseId)) {
      return {
        success: false,
        message: "Invalid Case ID",
        code: 400,
      };
    }

    const evidencesList = await db
      .collection(EVIDENCE_COLLECTION)
      .find({
        caseId,
        createdBy: session.user.id,
      })
      .toArray();

    return {
      success: true,
      evidences: evidencesList.map(serializeEvidence),
      message: "Evidence fetched successfully",
    };
  } catch (error) {
    console.error("Get Evidence By Case Error:", error);

    return {
      success: false,
      message: "Internal Server Error",
      code: 500,
    };
  }
}

/* =========================================
   GET EVIDENCE BY ID
========================================= */

export async function getEvidenceById(evidenceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized Access",
        code: 401,
      };
    }

    if (!isValidObjectId(evidenceId)) {
      return {
        success: false,
        message: "Invalid Evidence ID",
        code: 400,
      };
    }

    const evidence = await db.collection(EVIDENCE_COLLECTION).findOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    if (!evidence) {
      return {
        success: false,
        message: "Evidence not found",
        code: 404,
      };
    }

    return {
      success: true,
      message: "Evidence fetched successfully",
      evidence: serializeEvidence(evidence),
    };
  } catch (error) {
    console.error("Get Evidence By ID Error:", error);

    return {
      success: false,
      message: "Internal Server Error",
      code: 500,
    };
  }
}

/* =========================================
   GENERATE EVIDENCE DOWNLOAD URL
========================================= */

export async function createEvidenceDownloadUrl(evidenceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized",
      };
    }

    if (!ObjectId.isValid(evidenceId)) {
      return {
        success: false,
        message: "Invalid evidence ID",
      };
    }

    const evidence = await db.collection("evidences").findOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    if (!evidence?.attachment?.key) {
      return {
        success: false,
        message: "Attachment not found",
      };
    }

    const command = new GetObjectCommand({
      Bucket: getR2BucketName(),
      Key: evidence.attachment.key,

      // Tell the browser which file type it is.
      ResponseContentType:
        evidence.attachment.contentType || "application/octet-stream",

      // Display supported files inside the browser.
      ResponseContentDisposition: "inline",
    });

    const downloadUrl = await getSignedUrl(getR2Client(), command, {
      expiresIn: 3600,
    });

    await recordCustodyEvent({
      evidenceId,
      caseId: String(evidence.caseId ?? ""),
      actorId: session.user.id,
      action: "accessed",
      fileHash:
        typeof evidence.fileHash === "string" ? evidence.fileHash : null,
      metadata: {
        fileName: evidence.attachment.fileName,
      },
    });

    return {
      success: true,
      downloadUrl,
    };
  } catch (error) {
    console.error("Create evidence URL error:", error);

    return {
      success: false,
      message: "Unable to generate attachment URL",
    };
  }
}

/* =========================================
   DELETE EVIDENCE BY ID
========================================= */

export async function deleteEvidenceById(evidenceId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Unauthorized Access",
        code: 401,
      };
    }

    if (!isValidObjectId(evidenceId)) {
      return {
        success: false,
        message: "Invalid Evidence ID",
        code: 400,
      };
    }

    const evidenceTable = db.collection(EVIDENCE_COLLECTION);

    const evidence = await evidenceTable.findOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    if (!evidence) {
      return {
        success: false,
        message: "Evidence not found",
        code: 404,
      };
    }

    await recordCustodyEvent({
      evidenceId,
      caseId: String(evidence.caseId ?? ""),
      actorId: session.user.id,
      action: "deleted",
      fileHash:
        typeof evidence.fileHash === "string" ? evidence.fileHash : null,
      metadata: {
        title: String(evidence.title ?? ""),
      },
    });

    // Delete database record first.
    await evidenceTable.deleteOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    // Delete associated R2 object.
    if (typeof evidence.attachment?.key === "string") {
      try {
        await getR2Client().send(
          new DeleteObjectCommand({
            Bucket: getR2BucketName(),
            Key: evidence.attachment.key,
          }),
        );
      } catch (r2Error) {
        console.error("R2 File Deletion Error:", r2Error);

        return {
          success: true,
          message: "Evidence deleted, but its R2 file could not be deleted",
        };
      }
    }

    return {
      success: true,
      message: "Evidence deleted successfully",
    };
  } catch (error) {
    console.error("Delete Evidence Error:", error);

    return {
      success: false,
      message: "Internal Server Error",
      code: 500,
    };
  }
}

export async function getUserEvidences() {
  const session = await getSession();

  if (!session) {
    redirect("/login");
  }

  try {
    const evidencesCollection = db.collection("evidences");

    const evidences = await evidencesCollection
      .find({
        createdBy: session.user.id,
      })
      .sort({ createdAt: -1 })
      .toArray();

    const serializedEvidences = evidences.map((evidence) => {
      const attachment = evidence.attachment;

      return {
        _id: evidence._id.toString(),

        caseId: evidence.caseId?.toString() ?? "",

        personIds: normalizePersonIds(evidence),

        title: evidence.title ?? "",
        description: evidence.description ?? "",
        type: evidence.type ?? "other",

        source: evidence.source ?? "",
        sourceUrl: evidence.sourceUrl ?? "",

        status: evidence.status ?? "unverified",

        tags: Array.isArray(evidence.tags) ? evidence.tags : [],

        createdBy: evidence.createdBy ?? "",

        createdAt: evidence.createdAt
          ? new Date(evidence.createdAt).toISOString()
          : null,

        updatedAt: evidence.updatedAt
          ? new Date(evidence.updatedAt).toISOString()
          : null,

        attachment: attachment
          ? {
              key: attachment.key ?? "",
              fileName: attachment.fileName ?? "",
              contentType: attachment.contentType ?? "",
              size: attachment.size ?? 0,
            }
          : null,
      };
    });

    return {
      success: true,
      message: "Evidences fetched successfully.",
      evidences: serializedEvidences,
    };
  } catch (error) {
    console.error("Get user evidences error:", error);

    return {
      success: false,
      message: "Failed to fetch evidences.",
      evidences: [],
    };
  }
}

export async function updateEvidenceStatus(
  evidenceId: string,
  status: "verified" | "unverified" | "under_review",
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Unauthorized Access" };
    }

    if (!isValidObjectId(evidenceId)) {
      return { success: false, message: "Invalid Evidence ID" };
    }

    if (!ALLOWED_EVIDENCE_STATUSES.includes(status)) {
      return { success: false, message: "Invalid status" };
    }

    const existing = await db.collection(EVIDENCE_COLLECTION).findOne({
      _id: new ObjectId(evidenceId),
      createdBy: session.user.id,
    });

    if (!existing) {
      return { success: false, message: "Evidence not found" };
    }

    await db
      .collection(EVIDENCE_COLLECTION)
      .updateOne(
        { _id: new ObjectId(evidenceId), createdBy: session.user.id },
        { $set: { status, updatedAt: new Date() } },
      );

    await recordCustodyEvent({
      evidenceId,
      caseId: String(existing.caseId ?? ""),
      actorId: session.user.id,
      action: status === "verified" ? "verified" : "status_changed",
      fileHash:
        typeof existing.fileHash === "string" ? existing.fileHash : null,
      metadata: {
        previousStatus: existing.status ?? "unverified",
        newStatus: status,
      },
    });

    return {
      success: true,
      message: `Evidence status updated to ${status}.`,
    };
  } catch (error) {
    console.error("Update evidence status error:", error);
    return {
      success: false,
      message: "Failed to update evidence status.",
    };
  }
}
