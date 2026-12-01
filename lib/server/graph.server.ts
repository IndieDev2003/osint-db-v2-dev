"use server";

import "server-only";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import db from "@/lib/config/db";
import { getSession } from "@/lib/server/user.server";
import {
  ENTITY_TYPES,
  RELATIONSHIP_TYPES,
  type EntityType,
  type RelationshipType,
} from "@/lib/graph/graph.types";

type EntityInput = {
  name: string;
  type: EntityType;
  description?: string;
  attributes?: Record<string, unknown>;
  tags?: string[];
};

type RelationshipInput = {
  sourceEntityId: string;
  targetEntityId: string;
  type: RelationshipType;
  label?: string;
  description?: string;
  confidence?: number | null;
  evidenceIds?: string[];
  caseId?: string | null;
};

const entities = () => db.collection("entities");
const relationships = () => db.collection("relationships");
const caseEntities = () => db.collection("caseEntities");
const layouts = () => db.collection("graphLayouts");

let graphIndexes: Promise<void> | undefined;

async function ensureGraphIndexes() {
  if (!graphIndexes) {
    graphIndexes = Promise.all([
      entities().createIndex({ createdBy: 1, type: 1, updatedAt: -1 }),
      relationships().createIndex({ createdBy: 1, sourceEntityId: 1 }),
      relationships().createIndex({ createdBy: 1, targetEntityId: 1 }),
      relationships().createIndex({ createdBy: 1, caseId: 1 }),
      caseEntities().createIndex({ caseId: 1, entityId: 1 }, { unique: true }),
      caseEntities().createIndex({ entityId: 1, caseId: 1 }),
      layouts().createIndex({ userId: 1, caseId: 1, name: 1 }, { unique: true }),
    ]).then(() => undefined);
  }
  await graphIndexes;
}

async function currentUser() {
  const session = await getSession();
  if (!session?.user?.id) throw new Error("You must be signed in.");
  await ensureGraphIndexes();
  return session.user.id;
}

function validId(value: string) {
  return typeof value === "string" && ObjectId.isValid(value);
}

function idString(value: unknown) {
  return value instanceof ObjectId ? value.toHexString() : String(value ?? "");
}

function dateString(value: unknown) {
  const date = value instanceof Date ? value : new Date(value as string);
  return Number.isNaN(date.getTime()) ? new Date(0).toISOString() : date.toISOString();
}

function serializeEntity(item: Record<string, any>) {
  return {
    _id: idString(item._id),
    name: String(item.name ?? ""),
    type: item.type as EntityType,
    description: String(item.description ?? ""),
    attributes: item.attributes && typeof item.attributes === "object" ? item.attributes : {},
    tags: Array.isArray(item.tags) ? item.tags.filter((tag: unknown): tag is string => typeof tag === "string") : [],
    createdBy: String(item.createdBy ?? ""),
    createdAt: dateString(item.createdAt),
    updatedAt: dateString(item.updatedAt),
  };
}

function serializeRelationship(item: Record<string, any>) {
  return {
    _id: idString(item._id),
    sourceEntityId: idString(item.sourceEntityId),
    targetEntityId: idString(item.targetEntityId),
    type: item.type as RelationshipType,
    label: String(item.label ?? ""),
    description: String(item.description ?? ""),
    confidence: typeof item.confidence === "number" ? item.confidence : null,
    evidenceIds: Array.isArray(item.evidenceIds) ? item.evidenceIds.map(idString) : [],
    caseId: item.caseId ? idString(item.caseId) : null,
    createdBy: String(item.createdBy ?? ""),
    createdAt: dateString(item.createdAt),
    updatedAt: dateString(item.updatedAt),
  };
}

async function assertOwnedCase(caseId: string, userId: string) {
  if (!validId(caseId)) throw new Error("Invalid case ID.");
  const item = await db.collection("cases").findOne({
    _id: new ObjectId(caseId),
    creatorId: userId,
  });
  if (!item) throw new Error("Case not found or access denied.");
}

async function assertOwnedEntity(entityId: string, userId: string) {
  if (!validId(entityId)) throw new Error("Invalid entity ID.");
  const item = await entities().findOne({
    _id: new ObjectId(entityId),
    createdBy: userId,
  });
  if (!item) throw new Error("Entity not found or access denied.");
  return item;
}

async function assertCaseMembership(caseId: string, entityId: string) {
  const membership = await caseEntities().findOne({
    caseId: new ObjectId(caseId),
    entityId: new ObjectId(entityId),
  });
  if (!membership) throw new Error("Both entities must be added to this case first.");
}

function validateEntity(input: EntityInput) {
  if (!input || typeof input.name !== "string" || !input.name.trim()) {
    throw new Error("Entity name is required.");
  }
  if (input.name.trim().length > 200) throw new Error("Entity name is too long.");
  if (!ENTITY_TYPES.includes(input.type)) throw new Error("Invalid entity type.");
  if ((input.description ?? "").length > 5000) throw new Error("Description is too long.");
  const tags = Array.isArray(input.tags)
    ? [...new Set(input.tags.filter((tag): tag is string => typeof tag === "string").map((tag) => tag.trim()).filter(Boolean))].slice(0, 30)
    : [];
  return {
    name: input.name.trim(),
    type: input.type,
    description: (input.description ?? "").trim(),
    attributes: input.attributes && typeof input.attributes === "object" && !Array.isArray(input.attributes) ? input.attributes : {},
    tags,
  };
}

export async function getGraphData(options?: { caseId?: string; query?: string; types?: string[]; limit?: number }) {
  try {
    const userId = await currentUser();
    const caseId = options?.caseId;
    if (caseId) await assertOwnedCase(caseId, userId);

    const limit = Math.min(Math.max(options?.limit ?? 300, 1), 500);
    const entityFilter: Record<string, any> = { createdBy: userId };
    if (caseId) {
      const memberships = await caseEntities().find({ caseId: new ObjectId(caseId) }).project({ entityId: 1 }).limit(limit).toArray();
      entityFilter._id = { $in: memberships.map((item) => item.entityId) };
    }
    if (options?.query?.trim()) entityFilter.name = { $regex: options.query.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), $options: "i" };
    if (options?.types?.length) entityFilter.type = { $in: options.types.filter((type) => ENTITY_TYPES.includes(type as EntityType)) };

    const entityDocs = await entities().find(entityFilter).sort({ updatedAt: -1 }).limit(limit).toArray();
    const entityIds = entityDocs.map((item) => item._id);
    const relationshipFilter: Record<string, any> = {
      createdBy: userId,
      sourceEntityId: { $in: entityIds },
      targetEntityId: { $in: entityIds },
    };
    if (caseId) relationshipFilter.$or = [{ caseId: new ObjectId(caseId) }, { caseId: null }, { caseId: { $exists: false } }];

    const relationDocs = entityIds.length
      ? await relationships().find(relationshipFilter).limit(1000).toArray()
      : [];

    return {
      success: true,
      entities: entityDocs.map(serializeEntity),
      relationships: relationDocs.map(serializeRelationship),
    };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to load graph.", entities: [], relationships: [] };
  }
}

export async function createEntity(input: EntityInput, caseId?: string | null) {
  try {
    const userId = await currentUser();
    if (caseId) await assertOwnedCase(caseId, userId);
    const payload = validateEntity(input);
    const now = new Date();
    const result = await entities().insertOne({ ...payload, createdBy: userId, createdAt: now, updatedAt: now });
    if (caseId) {
      await caseEntities().updateOne(
        { caseId: new ObjectId(caseId), entityId: result.insertedId },
        { $setOnInsert: { caseId: new ObjectId(caseId), entityId: result.insertedId, addedBy: userId, createdAt: now } },
        { upsert: true },
      );
    }
    if (caseId) revalidatePath("/dashboard/cases/" + caseId + "/graph");
    revalidatePath("/dashboard/graph");
    return { success: true, entityId: result.insertedId.toHexString(), message: "Entity created." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to create entity." };
  }
}

export async function updateEntity(entityId: string, input: EntityInput) {
  try {
    const userId = await currentUser();
    await assertOwnedEntity(entityId, userId);
    const payload = validateEntity(input);
    await entities().updateOne(
      { _id: new ObjectId(entityId), createdBy: userId },
      { $set: { ...payload, updatedAt: new Date() } },
    );
    revalidatePath("/dashboard/graph");
    return { success: true, message: "Entity updated." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to update entity." };
  }
}

export async function deleteEntity(entityId: string) {
  try {
    const userId = await currentUser();
    await assertOwnedEntity(entityId, userId);
    const objectId = new ObjectId(entityId);
    await Promise.all([
      entities().deleteOne({ _id: objectId, createdBy: userId }),
      relationships().deleteMany({ createdBy: userId, $or: [{ sourceEntityId: objectId }, { targetEntityId: objectId }] }),
      caseEntities().deleteMany({ entityId: objectId }),
    ]);
    revalidatePath("/dashboard/graph");
    return { success: true, message: "Entity and its graph links deleted." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to delete entity." };
  }
}

export async function createRelationship(input: RelationshipInput) {
  try {
    const userId = await currentUser();
    if (!input || !validId(input.sourceEntityId) || !validId(input.targetEntityId)) throw new Error("Select two valid entities.");
    if (input.sourceEntityId === input.targetEntityId) throw new Error("An entity cannot be connected to itself.");
    if (!RELATIONSHIP_TYPES.includes(input.type)) throw new Error("Invalid relationship type.");
    await Promise.all([
      assertOwnedEntity(input.sourceEntityId, userId),
      assertOwnedEntity(input.targetEntityId, userId),
    ]);
    if (input.caseId) {
      await assertOwnedCase(input.caseId, userId);
      await assertCaseMembership(input.caseId, input.sourceEntityId);
      await assertCaseMembership(input.caseId, input.targetEntityId);
    }
    const evidenceIds = Array.isArray(input.evidenceIds) ? input.evidenceIds.slice(0, 20) : [];
    for (const id of evidenceIds) {
      if (!validId(id)) throw new Error("Invalid evidence reference.");
      const evidence = await db.collection("evidences").findOne({ _id: new ObjectId(id), createdBy: userId, ...(input.caseId ? { caseId: input.caseId } : {}) });
      if (!evidence) throw new Error("Evidence not found or access denied.");
    }
    const confidence = input.confidence == null ? null : Number(input.confidence);
    if (confidence !== null && (!Number.isFinite(confidence) || confidence < 0 || confidence > 100)) throw new Error("Confidence must be between 0 and 100.");
    const now = new Date();
    const result = await relationships().insertOne({
      sourceEntityId: new ObjectId(input.sourceEntityId),
      targetEntityId: new ObjectId(input.targetEntityId),
      type: input.type,
      label: (input.label ?? input.type).trim().slice(0, 100),
      description: (input.description ?? "").trim().slice(0, 5000),
      confidence,
      evidenceIds: evidenceIds.map((id) => new ObjectId(id)),
      caseId: input.caseId ? new ObjectId(input.caseId) : null,
      createdBy: userId,
      createdAt: now,
      updatedAt: now,
    });
    if (input.caseId) revalidatePath("/dashboard/cases/" + input.caseId + "/graph");
    revalidatePath("/dashboard/graph");
    return { success: true, relationshipId: result.insertedId.toHexString(), message: "Relationship created." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to create relationship." };
  }
}

export async function deleteRelationship(relationshipId: string) {
  try {
    const userId = await currentUser();
    if (!validId(relationshipId)) throw new Error("Invalid relationship ID.");
    const result = await relationships().deleteOne({ _id: new ObjectId(relationshipId), createdBy: userId });
    if (!result.deletedCount) throw new Error("Relationship not found or access denied.");
    revalidatePath("/dashboard/graph");
    return { success: true, message: "Relationship deleted." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to delete relationship." };
  }
}

export async function addEntityToCase(caseId: string, entityId: string) {
  try {
    const userId = await currentUser();
    await assertOwnedCase(caseId, userId);
    await assertOwnedEntity(entityId, userId);
    await caseEntities().updateOne(
      { caseId: new ObjectId(caseId), entityId: new ObjectId(entityId) },
      { $setOnInsert: { caseId: new ObjectId(caseId), entityId: new ObjectId(entityId), addedBy: userId, createdAt: new Date() } },
      { upsert: true },
    );
    revalidatePath("/dashboard/cases/" + caseId + "/graph");
    return { success: true, message: "Entity added to case." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to add entity to case." };
  }
}

export async function removeEntityFromCase(caseId: string, entityId: string) {
  try {
    const userId = await currentUser();
    await assertOwnedCase(caseId, userId);
    await assertOwnedEntity(entityId, userId);
    await caseEntities().deleteOne({ caseId: new ObjectId(caseId), entityId: new ObjectId(entityId) });
    await relationships().deleteMany({ createdBy: userId, caseId: new ObjectId(caseId), $or: [{ sourceEntityId: new ObjectId(entityId) }, { targetEntityId: new ObjectId(entityId) }] });
    revalidatePath("/dashboard/cases/" + caseId + "/graph");
    return { success: true, message: "Entity removed from case." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to remove entity from case." };
  }
}

export async function saveGraphLayout(input: { caseId?: string | null; name?: string; nodes: Array<{ id: string; x: number; y: number }>; viewport?: { x: number; y: number; zoom: number } }) {
  try {
    const userId = await currentUser();
    if (input.caseId) await assertOwnedCase(input.caseId, userId);
    const nodes = (input.nodes ?? []).filter((node) => validId(node.id) && Number.isFinite(node.x) && Number.isFinite(node.y)).slice(0, 500);
    const now = new Date();
    await layouts().updateOne(
      { userId, caseId: input.caseId ? new ObjectId(input.caseId) : null, name: (input.name ?? "Default").slice(0, 80) },
      { $set: { nodes, viewport: input.viewport, updatedAt: now }, $setOnInsert: { createdAt: now } },
      { upsert: true },
    );
    return { success: true, message: "Graph layout saved." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to save layout." };
  }
}

export async function getGraphLayout(caseId?: string | null) {
  try {
    const userId = await currentUser();
    if (caseId) await assertOwnedCase(caseId, userId);
    const layout = await layouts().findOne({ userId, caseId: caseId ? new ObjectId(caseId) : null, name: "Default" });
    return {
      success: true,
      layout: layout ? {
        nodes: Array.isArray(layout.nodes) ? layout.nodes.map((node: any) => ({ id: String(node.id), x: Number(node.x), y: Number(node.y) })) : [],
        viewport: layout.viewport ?? null,
      } : null,
    };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Unable to load layout.", layout: null };
  }
}

export async function importGraphData(input: { entities: EntityInput[]; relationships?: Array<{ sourceIndex: number; targetIndex: number; type: RelationshipType; label?: string; description?: string; confidence?: number | null }>; caseId?: string | null }) {
  try {
    const userId = await currentUser();
    if (!Array.isArray(input.entities) || input.entities.length < 1 || input.entities.length > 200) throw new Error("Import between 1 and 200 entities at a time.");
    if (input.caseId) await assertOwnedCase(input.caseId, userId);
    const docs = input.entities.map((item) => ({ ...validateEntity(item), createdBy: userId, createdAt: new Date(), updatedAt: new Date() }));
    const inserted = await entities().insertMany(docs);
    const ids = docs.map((_, index) => inserted.insertedIds[index]);
    if (input.caseId) {
      await caseEntities().insertMany(ids.map((entityId) => ({ caseId: new ObjectId(input.caseId!), entityId, addedBy: userId, createdAt: new Date() })));
    }
    const relations = (input.relationships ?? []).slice(0, 500);
    for (const relation of relations) {
      if (!Number.isInteger(relation.sourceIndex) || !Number.isInteger(relation.targetIndex) || !ids[relation.sourceIndex] || !ids[relation.targetIndex] || !RELATIONSHIP_TYPES.includes(relation.type)) continue;
      await relationships().insertOne({
        sourceEntityId: ids[relation.sourceIndex],
        targetEntityId: ids[relation.targetIndex],
        type: relation.type,
        label: (relation.label ?? relation.type).slice(0, 100),
        description: (relation.description ?? "").slice(0, 5000),
        confidence: relation.confidence ?? null,
        evidenceIds: [],
        caseId: input.caseId ? new ObjectId(input.caseId) : null,
        createdBy: userId,
        createdAt: new Date(),
        updatedAt: new Date(),
      });
    }
    revalidatePath("/dashboard/graph");
    if (input.caseId) revalidatePath("/dashboard/cases/" + input.caseId + "/graph");
    return { success: true, importedEntities: ids.length, importedRelationships: relations.length, message: "Graph data imported." };
  } catch (error) {
    return { success: false, message: error instanceof Error ? error.message : "Import failed." };
  }
}
