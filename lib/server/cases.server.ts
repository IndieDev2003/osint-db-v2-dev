"use server";

import "server-only";

import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { type Document, ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import db from "../config/db";
import { getR2BucketName, getR2Client } from "./r2.server";
import { getSession } from "./user.server";

export interface AddCaseProps {
  title: string;
  status: "open" | "in_progress" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  tags: string[];
  purpose: string;
  description: string;
}

export interface CaseDocument extends Document {
  title: string;
  status: "open" | "in_progress" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  tags: string[];
  purpose: string;
  description: string;
  creatorId: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface SerializedCase {
  _id: string;
  title: string;
  status: "open" | "in_progress" | "closed";
  priority: "low" | "medium" | "high" | "critical";
  tags: string[];
  purpose: string;
  description: string;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
}

const VALID_STATUSES = ["open", "in_progress", "closed"] as const;

const VALID_PRIORITIES = ["low", "medium", "high", "critical"] as const;

/**
 * Authentication helper.
 * Keep redirect outside the calling function's try/catch.
 */
async function requireSession() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  return session;
}

/**
 * Validate and normalize case input.
 */
function validateCaseInput(props: AddCaseProps) {
  if (!props || typeof props !== "object") {
    throw new Error("Invalid case data.");
  }

  const title = typeof props.title === "string" ? props.title.trim() : "";

  const purpose = typeof props.purpose === "string" ? props.purpose.trim() : "";

  const description =
    typeof props.description === "string" ? props.description.trim() : "";

  if (!title) {
    throw new Error("Case title is required.");
  }

  if (title.length > 200) {
    throw new Error("Case title cannot exceed 200 characters.");
  }

  if (purpose.length > 1000) {
    throw new Error("Case purpose cannot exceed 1000 characters.");
  }

  if (description.length > 10000) {
    throw new Error("Case description cannot exceed 10000 characters.");
  }

  if (!VALID_STATUSES.includes(props.status)) {
    throw new Error("Invalid case status.");
  }

  if (!VALID_PRIORITIES.includes(props.priority)) {
    throw new Error("Invalid case priority.");
  }

  if (!Array.isArray(props.tags)) {
    throw new Error("Invalid case tags.");
  }

  if (props.tags.length > 30) {
    throw new Error("A case cannot have more than 30 tags.");
  }

  const tags = [
    ...new Set(
      props.tags
        .filter((tag): tag is string => typeof tag === "string")
        .map((tag) => tag.trim())
        .filter(Boolean),
    ),
  ];

  if (tags.some((tag) => tag.length > 50)) {
    throw new Error("Each tag cannot exceed 50 characters.");
  }

  return {
    title,
    status: props.status,
    priority: props.priority,
    tags,
    purpose,
    description,
  };
}

/**
 * Serialize MongoDB document for Server/Client Component usage.
 */
function serializeCase(item: CaseDocument): SerializedCase {
  return {
    _id: item._id.toString(),
    title: item.title,
    status: item.status,
    priority: item.priority,
    tags: item.tags ?? [],
    purpose: item.purpose ?? "",
    description: item.description ?? "",
    creatorId: item.creatorId,
    createdAt: item.createdAt.toISOString(),
    updatedAt: item.updatedAt.toISOString(),
  };
}

/**
 * CREATE CASE
 */
export async function addCase(props: AddCaseProps) {
  const session = await requireSession();

  try {
    const validatedData = validateCaseInput(props);

    const casesDb = db.collection<CaseDocument>("cases");

    const now = new Date();

    const newCase: CaseDocument = {
      ...validatedData,
      creatorId: session.user.id,
      createdAt: now,
      updatedAt: now,
    };

    const result = await casesDb.insertOne(newCase);

    return {
      success: true,
      message: "Case created successfully.",
      data: {
        ...validatedData,
        creatorId: session.user.id,
        _id: result.insertedId.toString(),
        createdAt: now.toISOString(),
        updatedAt: now.toISOString(),
      } satisfies SerializedCase,
    };
  } catch (error) {
    console.error("Add case error:", error);

    return {
      success: false,
      message:
        error instanceof Error ? error.message : "Failed to create case.",
    };
  }
}

/**
 * GET ALL CASES CREATED BY CURRENT USER
 */
export async function getUserCases() {
  const session = await requireSession();

  try {
    const casesDb = db.collection<CaseDocument>("cases");

    const cases = await casesDb
      .find({
        creatorId: session.user.id,
      })
      .sort({
        createdAt: -1,
      })
      .toArray();

    return {
      success: true,
      message: "Cases fetched successfully.",
      data: cases.map((item) => serializeCase(item)),
    };
  } catch (error) {
    console.error("Get user cases error:", error);

    return {
      success: false,
      message: "Failed to fetch cases.",
      data: [],
    };
  }
}

/**
 * DELETE CASE
 */

export async function deleteCaseById(id: string) {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  if (!ObjectId.isValid(id)) {
    return {
      success: false,
      message: "Invalid case ID.",
    };
  }

  try {
    const caseId = new ObjectId(id);

    const casesCollection = db.collection("cases");
    const personsCollection = db.collection("persons");
    const evidencesCollection = db.collection("evidences");

    // 1. Verify that the case exists and belongs to the user.
    const existingCase = await casesCollection.findOne({
      _id: caseId,
      creatorId: session.user.id,
    });

    if (!existingCase) {
      return {
        success: false,
        message: "Case not found or you do not have permission to delete it.",
      };
    }

    // 2. Delete all persons associated with this case (handles ObjectId and legacy string caseId).
    const deletedPersons = await personsCollection.deleteMany({
      caseId: { $in: [caseId, id] },
    });

    // 3. Clean up R2 attachments and delete all evidence associated with this case.
    const caseEvidences = await evidencesCollection
      .find(
        { caseId: { $in: [caseId, id] } },
        { projection: { "attachment.key": 1 } },
      )
      .toArray();

    const attachmentKeys = caseEvidences
      .map((item) => item.attachment?.key)
      .filter(
        (key): key is string => typeof key === "string" && key.length > 0,
      );

    if (attachmentKeys.length > 0) {
      await Promise.allSettled(
        attachmentKeys.map((key) =>
          getR2Client().send(
            new DeleteObjectCommand({
              Bucket: getR2BucketName(),
              Key: key,
            }),
          ),
        ),
      );
    }

    const deletedEvidences = await evidencesCollection.deleteMany({
      caseId: { $in: [caseId, id] },
    });

    // 4. Delete the case itself.
    const deletedCase = await casesCollection.deleteOne({
      _id: caseId,
      creatorId: session.user.id,
    });

    if (deletedCase.deletedCount === 0) {
      return {
        success: false,
        message: "Failed to delete case.",
      };
    }

    return {
      success: true,
      message: "Case and all associated records deleted successfully.",
      deleted: {
        cases: deletedCase.deletedCount,
        persons: deletedPersons.deletedCount,
        evidences: deletedEvidences.deletedCount,
      },
    };
  } catch (error) {
    console.error("Delete case error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting the case.",
    };
  }
}

/**
 * GET SINGLE CASE BY ID
 */
export async function getCaseById(id: string) {
  const session = await requireSession();

  try {
    if (typeof id !== "string" || !ObjectId.isValid(id)) {
      return {
        success: false,
        message: "Invalid case ID.",
        data: null,
      };
    }

    const casesDb = db.collection<CaseDocument>("cases");

    const result = await casesDb.findOne({
      _id: new ObjectId(id),
      creatorId: session.user.id,
    });

    if (!result) {
      return {
        success: false,
        message: "Case not found or you don't have permission to access it.",
        data: null,
      };
    }

    return {
      success: true,
      message: "Case fetched successfully.",
      data: serializeCase(result),
    };
  } catch (error) {
    console.error("Get case by ID error:", error);

    return {
      success: false,
      message: "Failed to fetch case.",
      data: null,
    };
  }
}
