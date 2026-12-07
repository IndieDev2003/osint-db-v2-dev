"use server";

import "server-only";

import { db } from "@/lib/config/db";
import { getSession } from "@/lib/server/user.server";

export async function getDashboardOverview() {
  const session = await getSession();
  const userId = session?.user?.id;

  if (!userId) {
    return null;
  }

  const [
    totalCases,
    activeCases,
    criticalCases,
    totalEvidence,
    totalPersons,
    totalEntities,
    totalIocs,
    totalBlogs,
    recentCases,
    recentExecutions,
    recentEvidences,
  ] = await Promise.all([
    db.collection("cases").countDocuments({ creatorId: userId }),
    db.collection("cases").countDocuments({
      creatorId: userId,
      status: { $in: ["open", "in_progress"] },
    }),
    db.collection("cases").countDocuments({
      creatorId: userId,
      priority: "critical",
      status: { $ne: "closed" },
    }),
    db.collection("evidences").countDocuments({ createdBy: userId }),
    db.collection("persons").countDocuments({ createdBy: userId }),
    db.collection("entities").countDocuments({ createdBy: userId }),
    db.collection("iocs").countDocuments({ createdBy: userId }),
    db.collection("blogs").countDocuments({ authorId: userId }),
    db
      .collection("cases")
      .find({ creatorId: userId })
      .sort({ updatedAt: -1 })
      .limit(5)
      .toArray(),
    db
      .collection("toolExecutions")
      .find({ userId })
      .sort({ createdAt: -1 })
      .limit(6)
      .toArray(),
    db
      .collection("evidences")
      .find({ createdBy: userId })
      .sort({ createdAt: -1 })
      .limit(5)
      .toArray(),
  ]);

  return {
    userName: session.user.name || "Researcher",
    stats: {
      totalCases,
      activeCases,
      criticalCases,
      totalEvidence,
      totalPersons,
      totalEntities,
      totalIocs,
      totalBlogs,
    },
    recentCases: recentCases.map((c) => ({
      _id: c._id.toString(),
      title: String(c.title ?? ""),
      status: String(c.status ?? "open"),
      priority: String(c.priority ?? "medium"),
      updatedAt: c.updatedAt ? new Date(c.updatedAt).toISOString() : "",
    })),
    recentExecutions: recentExecutions.map((ex) => ({
      _id: ex._id.toString(),
      toolId: String(ex.toolId ?? ""),
      toolName: String(ex.toolName ?? ""),
      input: String(ex.input ?? ""),
      summary: String(ex.summary ?? ""),
      createdAt: ex.createdAt ? new Date(ex.createdAt).toISOString() : "",
    })),
    recentEvidences: recentEvidences.map((ev) => ({
      _id: ev._id.toString(),
      caseId: String(ev.caseId ?? ""),
      title: String(ev.title ?? ""),
      type: String(ev.type ?? "other"),
      status: String(ev.status ?? "unverified"),
      createdAt: ev.createdAt ? new Date(ev.createdAt).toISOString() : "",
    })),
  };
}
