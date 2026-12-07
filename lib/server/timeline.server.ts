"use server";

import "server-only";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import { getSession } from "@/lib/server/user.server";

const TIMELINE_CATEGORIES = [
  "observation",
  "recon",
  "evidence",
  "incident",
  "milestone",
] as const;

const createTimelineEventSchema = z.object({
  caseId: z.string().min(1),
  title: z.string().trim().min(1, "Event title is required.").max(200),
  description: z.string().trim().max(2000).optional().default(""),
  occurredAt: z.string().min(1, "Event date/time is required."),
  category: z.enum(TIMELINE_CATEGORIES).default("observation"),
  source: z.string().trim().max(200).optional().default(""),
  confidence: z.enum(["low", "medium", "high"]).default("medium"),
});

export interface SerializedTimelineEvent {
  _id: string;
  caseId: string;
  title: string;
  description: string;
  occurredAt: string;
  category: (typeof TIMELINE_CATEGORIES)[number];
  source: string;
  confidence: "low" | "medium" | "high";
  origin: "manual" | "recon" | "ai_suggested";
  createdAt: string;
}

export async function getCaseTimelineEvents(caseId: string) {
  const session = await getSession();
  if (!session?.user?.id || !ObjectId.isValid(caseId)) {
    return { success: false, events: [] as SerializedTimelineEvent[] };
  }

  const docs = await db
    .collection("timelineEvents")
    .find({ caseId, createdBy: session.user.id })
    .sort({ occurredAt: -1 })
    .limit(200)
    .toArray();

  const events: SerializedTimelineEvent[] = docs.map((doc) => ({
    _id: doc._id.toString(),
    caseId: String(doc.caseId ?? ""),
    title: String(doc.title ?? ""),
    description: String(doc.description ?? ""),
    occurredAt: doc.occurredAt ? new Date(doc.occurredAt).toISOString() : "",
    category: TIMELINE_CATEGORIES.includes(doc.category)
      ? doc.category
      : "observation",
    source: String(doc.source ?? ""),
    confidence:
      doc.confidence === "low" ||
      doc.confidence === "medium" ||
      doc.confidence === "high"
        ? doc.confidence
        : "medium",
    origin:
      doc.origin === "recon" || doc.origin === "ai_suggested"
        ? doc.origin
        : "manual",
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));

  return { success: true, events };
}

export async function createTimelineEvent(
  rawInput: z.input<typeof createTimelineEventSchema>,
) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = createTimelineEventSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid timeline event.",
      };
    }

    const data = parsed.data;
    if (!ObjectId.isValid(data.caseId)) {
      return { success: false, message: "Invalid Case ID." };
    }

    const ownedCase = await db.collection("cases").findOne({
      _id: new ObjectId(data.caseId),
      creatorId: session.user.id,
    });
    if (!ownedCase) {
      return { success: false, message: "Case not found or unauthorized." };
    }

    const occurredDate = new Date(data.occurredAt);
    if (Number.isNaN(occurredDate.getTime())) {
      return { success: false, message: "Invalid date/time format." };
    }

    await ensureDatabaseIndexes();
    const now = new Date();

    const res = await db.collection("timelineEvents").insertOne({
      caseId: data.caseId,
      title: data.title,
      description: data.description,
      occurredAt: occurredDate,
      category: data.category,
      source: data.source,
      confidence: data.confidence,
      origin: "manual",
      createdBy: session.user.id,
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath(`/dashboard/cases/${data.caseId}`);
    return {
      success: true,
      message: "Timeline event added.",
      eventId: res.insertedId.toString(),
    };
  } catch (error) {
    console.error("Create timeline event error:", error);
    return { success: false, message: "Failed to add timeline event." };
  }
}

export async function deleteTimelineEventById(eventId: string, caseId: string) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !ObjectId.isValid(eventId)) {
      return { success: false, message: "Invalid request." };
    }

    const res = await db.collection("timelineEvents").deleteOne({
      _id: new ObjectId(eventId),
      createdBy: session.user.id,
    });

    if (res.deletedCount === 0) {
      return { success: false, message: "Event not found." };
    }

    revalidatePath(`/dashboard/cases/${caseId}`);
    return { success: true, message: "Event deleted." };
  } catch (error) {
    console.error("Delete timeline event error:", error);
    return { success: false, message: "Failed to delete event." };
  }
}
