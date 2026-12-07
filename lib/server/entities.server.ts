"use server";

import "server-only";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import { getSession } from "@/lib/server/user.server";

const ENTITY_TYPES = [
  "person",
  "organization",
  "company",
  "domain",
  "ip_address",
  "email",
  "phone",
  "username",
  "website",
  "social_account",
  "location",
  "crypto_wallet",
  "file_hash",
  "threat_actor",
  "malware",
  "custom",
] as const;

const RELATIONSHIP_ORIGINS = [
  "observed",
  "analyst_confirmed",
  "ai_suggested",
] as const;

const createEntitySchema = z.object({
  name: z.string().trim().min(1, "Entity name is required.").max(200),
  value: z.string().trim().min(1, "Identifier value is required.").max(500),
  type: z.enum(ENTITY_TYPES),
  description: z.string().trim().max(4000).optional().default(""),
  confidence: z.enum(["low", "medium", "high"]).default("medium"),
  verificationStatus: z
    .enum(["unverified", "verified", "disputed"])
    .default("unverified"),
  tags: z.array(z.string().trim().max(50)).max(30).optional().default([]),
  caseId: z.string().optional(),
});

const createRelationshipSchema = z.object({
  caseId: z.string().optional(),
  sourceEntityId: z.string().min(1),
  targetEntityId: z.string().min(1),
  type: z.string().trim().min(1).max(80),
  label: z.string().trim().min(1).max(120),
  confidence: z.enum(["low", "medium", "high"]).default("medium"),
  origin: z.enum(RELATIONSHIP_ORIGINS).default("analyst_confirmed"),
  notes: z.string().trim().max(2000).optional().default(""),
});

export interface SerializedEntity {
  _id: string;
  name: string;
  value: string;
  type: (typeof ENTITY_TYPES)[number];
  description: string;
  confidence: "low" | "medium" | "high";
  verificationStatus: "unverified" | "verified" | "disputed";
  tags: string[];
  caseIds: string[];
  createdAt: string;
  updatedAt: string;
}

export interface SerializedRelationship {
  _id: string;
  caseId: string | null;
  sourceEntityId: string;
  targetEntityId: string;
  type: string;
  label: string;
  confidence: "low" | "medium" | "high";
  origin: (typeof RELATIONSHIP_ORIGINS)[number];
  notes: string;
  createdAt: string;
}

export async function getUserEntities(caseId?: string) {
  const session = await getSession();
  if (!session?.user?.id) {
    return { success: false, entities: [] as SerializedEntity[] };
  }

  const query: Record<string, unknown> = { createdBy: session.user.id };
  if (caseId && ObjectId.isValid(caseId)) {
    query.caseIds = caseId;
  }

  const docs = await db
    .collection("entities")
    .find(query)
    .sort({ updatedAt: -1 })
    .limit(200)
    .toArray();

  const entities: SerializedEntity[] = docs.map((doc) => ({
    _id: doc._id.toString(),
    name: String(doc.name ?? ""),
    value: String(doc.value ?? doc.name ?? ""),
    type: ENTITY_TYPES.includes(doc.type) ? doc.type : "custom",
    description: String(doc.description ?? ""),
    confidence:
      doc.confidence === "low" ||
      doc.confidence === "medium" ||
      doc.confidence === "high"
        ? doc.confidence
        : "medium",
    verificationStatus:
      doc.verificationStatus === "verified" ||
      doc.verificationStatus === "disputed" ||
      doc.verificationStatus === "unverified"
        ? doc.verificationStatus
        : "unverified",
    tags: Array.isArray(doc.tags)
      ? doc.tags.filter((t): t is string => typeof t === "string")
      : [],
    caseIds: Array.isArray(doc.caseIds) ? doc.caseIds.map(String) : [],
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
    updatedAt: doc.updatedAt ? new Date(doc.updatedAt).toISOString() : "",
  }));

  return { success: true, entities };
}

export async function createEntity(
  rawInput: z.input<typeof createEntitySchema>,
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = createEntitySchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid entity input.",
      };
    }

    await ensureDatabaseIndexes();
    const data = parsed.data;
    const caseIds: string[] = [];

    if (data.caseId) {
      if (!ObjectId.isValid(data.caseId)) {
        return { success: false, message: "Invalid case ID." };
      }
      const owned = await db.collection("cases").findOne({
        _id: new ObjectId(data.caseId),
        creatorId: session.user.id,
      });
      if (!owned) {
        return { success: false, message: "Case not found or unauthorized." };
      }
      caseIds.push(data.caseId);
    }

    const now = new Date();
    const res = await db.collection("entities").insertOne({
      name: data.name,
      value: data.value,
      type: data.type,
      description: data.description,
      attributes: {},
      tags: [...new Set(data.tags.filter(Boolean))],
      confidence: data.confidence,
      verificationStatus: data.verificationStatus,
      caseIds,
      createdBy: session.user.id,
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/entities");
    if (data.caseId) revalidatePath(`/dashboard/cases/${data.caseId}`);

    return {
      success: true,
      message: "Entity created.",
      entityId: res.insertedId.toString(),
    };
  } catch (error) {
    console.error("Create entity error:", error);
    return { success: false, message: "Failed to create entity." };
  }
}

export async function deleteEntityById(entityId: string) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !ObjectId.isValid(entityId)) {
      return { success: false, message: "Invalid request." };
    }

    const res = await db.collection("entities").deleteOne({
      _id: new ObjectId(entityId),
      createdBy: session.user.id,
    });

    if (res.deletedCount === 0) {
      return { success: false, message: "Entity not found." };
    }

    await db.collection("relationships").deleteMany({
      createdBy: session.user.id,
      $or: [{ sourceEntityId: entityId }, { targetEntityId: entityId }],
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/entities");
    return { success: true, message: "Entity deleted." };
  } catch (error) {
    console.error("Delete entity error:", error);
    return { success: false, message: "Failed to delete entity." };
  }
}

export async function getUserRelationships(caseId?: string) {
  const session = await getSession();
  if (!session?.user?.id) {
    return { success: false, relationships: [] as SerializedRelationship[] };
  }

  const query: Record<string, unknown> = { createdBy: session.user.id };
  if (caseId && ObjectId.isValid(caseId)) {
    query.caseId = caseId;
  }

  const docs = await db
    .collection("relationships")
    .find(query)
    .sort({ createdAt: -1 })
    .limit(300)
    .toArray();

  const relationships: SerializedRelationship[] = docs.map((doc) => ({
    _id: doc._id.toString(),
    caseId: doc.caseId ? String(doc.caseId) : null,
    sourceEntityId: String(doc.sourceEntityId ?? ""),
    targetEntityId: String(doc.targetEntityId ?? ""),
    type: String(doc.type ?? "ASSOCIATED_WITH"),
    label: String(doc.label ?? doc.type ?? "Related"),
    confidence:
      doc.confidence === "low" ||
      doc.confidence === "medium" ||
      doc.confidence === "high"
        ? doc.confidence
        : "medium",
    origin: RELATIONSHIP_ORIGINS.includes(doc.origin)
      ? doc.origin
      : "analyst_confirmed",
    notes: String(doc.notes ?? ""),
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));

  return { success: true, relationships };
}

export async function createEntityRelationship(
  rawInput: z.input<typeof createRelationshipSchema>,
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = createRelationshipSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message:
          parsed.error.issues[0]?.message || "Invalid relationship input.",
      };
    }

    const data = parsed.data;
    if (data.sourceEntityId === data.targetEntityId) {
      return {
        success: false,
        message: "Source and target entities must be different.",
      };
    }

    if (
      !ObjectId.isValid(data.sourceEntityId) ||
      !ObjectId.isValid(data.targetEntityId)
    ) {
      return { success: false, message: "Invalid entity IDs." };
    }

    const foundCount = await db.collection("entities").countDocuments({
      _id: {
        $in: [
          new ObjectId(data.sourceEntityId),
          new ObjectId(data.targetEntityId),
        ],
      },
      createdBy: session.user.id,
    });

    if (foundCount < 2) {
      return {
        success: false,
        message: "Both entities must belong to your workspace.",
      };
    }

    await ensureDatabaseIndexes();
    const now = new Date();

    const res = await db.collection("relationships").insertOne({
      caseId: data.caseId && ObjectId.isValid(data.caseId) ? data.caseId : null,
      sourceEntityId: data.sourceEntityId,
      targetEntityId: data.targetEntityId,
      type: data.type,
      label: data.label,
      confidence: data.confidence,
      origin: data.origin,
      notes: data.notes,
      evidenceIds: [],
      createdBy: session.user.id,
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath("/dashboard/entities");
    if (data.caseId) {
      revalidatePath(`/dashboard/cases/${data.caseId}`);
      revalidatePath(`/dashboard/cases/${data.caseId}/graph`);
    }

    return {
      success: true,
      message: "Relationship created.",
      relationshipId: res.insertedId.toString(),
    };
  } catch (error) {
    console.error("Create relationship error:", error);
    return { success: false, message: "Failed to create relationship." };
  }
}

export async function deleteRelationshipById(relationshipId: string) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !ObjectId.isValid(relationshipId)) {
      return { success: false, message: "Invalid request." };
    }

    const res = await db.collection("relationships").deleteOne({
      _id: new ObjectId(relationshipId),
      createdBy: session.user.id,
    });

    if (res.deletedCount === 0) {
      return { success: false, message: "Relationship not found." };
    }

    revalidatePath("/dashboard/entities");
    return { success: true, message: "Relationship deleted." };
  } catch (error) {
    console.error("Delete relationship error:", error);
    return { success: false, message: "Failed to delete relationship." };
  }
}
