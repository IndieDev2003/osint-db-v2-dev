"use server";

import "server-only";

import { ObjectId } from "mongodb";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import { getSession } from "@/lib/server/user.server";

const IOC_TYPES = ["ip", "domain", "url", "hash", "email", "cve"] as const;
const IOC_SEVERITIES = ["low", "medium", "high", "critical"] as const;
const IOC_STATUSES = ["active", "expired", "false_positive"] as const;
const TLP_LEVELS = ["TLP:CLEAR", "TLP:GREEN", "TLP:AMBER", "TLP:RED"] as const;

const createIocSchema = z.object({
  type: z.enum(IOC_TYPES),
  value: z.string().trim().min(1, "Indicator value is required.").max(2048),
  severity: z.enum(IOC_SEVERITIES).default("medium"),
  confidence: z.enum(["low", "medium", "high"]).default("medium"),
  status: z.enum(IOC_STATUSES).default("active"),
  tlp: z.enum(TLP_LEVELS).default("TLP:AMBER"),
  source: z.string().trim().max(200).optional().default("Analyst Observation"),
  notes: z.string().trim().max(2000).optional().default(""),
  tags: z.array(z.string().trim().max(50)).max(30).optional().default([]),
  caseId: z.string().optional(),
});

export interface SerializedIoc {
  _id: string;
  type: (typeof IOC_TYPES)[number];
  value: string;
  severity: (typeof IOC_SEVERITIES)[number];
  confidence: "low" | "medium" | "high";
  status: (typeof IOC_STATUSES)[number];
  tlp: (typeof TLP_LEVELS)[number];
  source: string;
  notes: string;
  tags: string[];
  caseId: string | null;
  createdAt: string;
}

export async function getUserIocs() {
  const session = await getSession();
  if (!session?.user?.id) {
    return { success: false, iocs: [] as SerializedIoc[] };
  }

  const docs = await db
    .collection("iocs")
    .find({ createdBy: session.user.id })
    .sort({ createdAt: -1 })
    .limit(250)
    .toArray();

  const iocs: SerializedIoc[] = docs.map((doc) => ({
    _id: doc._id.toString(),
    type: IOC_TYPES.includes(doc.type) ? doc.type : "domain",
    value: String(doc.value ?? ""),
    severity: IOC_SEVERITIES.includes(doc.severity) ? doc.severity : "medium",
    confidence:
      doc.confidence === "low" ||
      doc.confidence === "medium" ||
      doc.confidence === "high"
        ? doc.confidence
        : "medium",
    status: IOC_STATUSES.includes(doc.status) ? doc.status : "active",
    tlp: TLP_LEVELS.includes(doc.tlp) ? doc.tlp : "TLP:AMBER",
    source: String(doc.source ?? ""),
    notes: String(doc.notes ?? ""),
    tags: Array.isArray(doc.tags)
      ? doc.tags.filter((t): t is string => typeof t === "string")
      : [],
    caseId: doc.caseId ? String(doc.caseId) : null,
    createdAt: doc.createdAt ? new Date(doc.createdAt).toISOString() : "",
  }));

  return { success: true, iocs };
}

export async function createIoc(rawInput: z.input<typeof createIocSchema>) {
  try {
    const session = await getSession();
    if (!session?.user?.id) {
      return { success: false, message: "Authentication required." };
    }

    const parsed = createIocSchema.safeParse(rawInput);
    if (!parsed.success) {
      return {
        success: false,
        message: parsed.error.issues[0]?.message || "Invalid IOC input.",
      };
    }

    await ensureDatabaseIndexes();
    const data = parsed.data;
    let validCaseId: string | null = null;

    if (data.caseId) {
      if (!ObjectId.isValid(data.caseId)) {
        return { success: false, message: "Invalid Case ID." };
      }
      const owned = await db.collection("cases").findOne({
        _id: new ObjectId(data.caseId),
        creatorId: session.user.id,
      });
      if (!owned) {
        return { success: false, message: "Case not found or unauthorized." };
      }
      validCaseId = data.caseId;
    }

    const now = new Date();
    const res = await db.collection("iocs").insertOne({
      type: data.type,
      value: data.value,
      severity: data.severity,
      confidence: data.confidence,
      status: data.status,
      tlp: data.tlp,
      source: data.source,
      notes: data.notes,
      tags: [...new Set(data.tags.filter(Boolean))],
      caseId: validCaseId,
      createdBy: session.user.id,
      createdAt: now,
      updatedAt: now,
    });

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/iocs");
    return {
      success: true,
      message: "Indicator added.",
      iocId: res.insertedId.toString(),
    };
  } catch (error) {
    console.error("Create IOC error:", error);
    return { success: false, message: "Failed to add indicator." };
  }
}

export async function deleteIocById(iocId: string) {
  try {
    const session = await getSession();
    if (!session?.user?.id || !ObjectId.isValid(iocId)) {
      return { success: false, message: "Invalid request." };
    }

    const res = await db.collection("iocs").deleteOne({
      _id: new ObjectId(iocId),
      createdBy: session.user.id,
    });

    if (res.deletedCount === 0) {
      return { success: false, message: "Indicator not found." };
    }

    revalidatePath("/dashboard");
    revalidatePath("/dashboard/iocs");
    return { success: true, message: "Indicator deleted." };
  } catch (error) {
    console.error("Delete IOC error:", error);
    return { success: false, message: "Failed to delete indicator." };
  }
}
