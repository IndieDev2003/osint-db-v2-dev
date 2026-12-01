"use server";

import { DeleteObjectCommand } from "@aws-sdk/client-s3";
import { type Document, ObjectId } from "mongodb";
import { redirect } from "next/navigation";
import { db } from "../config/db";
import { getR2BucketName, getR2Client } from "./r2.server";
import { getSession } from "./user.server";

type PersonStatus = "active" | "inactive" | "unknown";

type PersonPayload = {
  name: string;
  role: string;
  status: PersonStatus;
  description: string;
  tags: string[];
};

function serializeString(value: unknown): string {
  if (value instanceof ObjectId) {
    return value.toHexString();
  }

  return typeof value === "string" ? value : "";
}

function serializeDate(value: unknown): string {
  const date =
    value instanceof Date ? value : new Date(value as string | number);

  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return date.toISOString();
}

function serializeTags(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .filter((tag): tag is string => typeof tag === "string")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

function serializePerson(person: Document) {
  const status: PersonStatus =
    person.status === "active" ||
    person.status === "inactive" ||
    person.status === "unknown"
      ? person.status
      : "unknown";

  return {
    _id: serializeString(person._id),
    caseId: serializeString(person.caseId),
    name: serializeString(person.name),
    role: serializeString(person.role),
    status,
    description: serializeString(person.description),
    tags: serializeTags(person.tags),
    createdBy: serializeString(person.createdBy),
    createdAt: serializeDate(person.createdAt),
    updatedAt: serializeDate(person.updatedAt),
  };
}

// ADD PERSON
export async function addPersonWithCaseId({
  caseId,
  payload,
}: {
  caseId: string;
  payload: PersonPayload;
}) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
      };
    }

    if (!caseId || !ObjectId.isValid(caseId)) {
      return {
        success: false,
        message: "Invalid Case ID",
      };
    }

    if (!payload || typeof payload.name !== "string" || !payload.name.trim()) {
      return {
        success: false,
        message: "Person name is required",
      };
    }

    const allowedStatuses: PersonStatus[] = ["active", "inactive", "unknown"];

    if (!allowedStatuses.includes(payload.status)) {
      return {
        success: false,
        message: "Invalid person status",
      };
    }

    const caseObjectId = new ObjectId(caseId);
    const parentCase = await db.collection("cases").findOne({
      _id: caseObjectId,
      creatorId: session.user.id,
    });

    if (!parentCase) {
      return {
        success: false,
        message: "Case not found or you do not have permission to modify it",
      };
    }

    const person = {
      caseId: caseObjectId,
      name: payload.name.trim(),
      role: payload.role?.trim() || "",
      status: payload.status,
      description: payload.description?.trim() || "",
      tags: Array.isArray(payload.tags)
        ? [
            ...new Set(
              payload.tags
                .filter((tag): tag is string => typeof tag === "string")
                .map((tag) => tag.trim())
                .filter(Boolean),
            ),
          ]
        : [],
      createdBy: session.user.id,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const result = await db.collection("persons").insertOne(person);

    return {
      success: true,
      message: "Person added successfully",
      personId: result.insertedId.toHexString(),
    };
  } catch (error) {
    console.error("Add Person Error:", error);

    return {
      success: false,
      message: "Something went wrong while adding person",
    };
  }
}

// GET PERSONS BY CASE ID
export async function getPersonsByCaseId(caseId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
        persons: [],
      };
    }

    if (!caseId || !ObjectId.isValid(caseId)) {
      return {
        success: false,
        message: "Invalid Case ID",
        persons: [],
      };
    }

    const persons = await db
      .collection("persons")
      .find({
        caseId: new ObjectId(caseId),
        createdBy: session.user.id,
      })
      .sort({ createdAt: -1 })
      .toArray();

    return {
      success: true,
      message: "Persons fetched successfully",
      persons: persons.map(serializePerson),
    };
  } catch (error) {
    console.error("Get Persons Error:", error);

    return {
      success: false,
      message: "Failed to fetch persons",
      persons: [],
    };
  }
}

// GET SINGLE PERSON
export async function getPersonWithId(personId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
        person: null,
      };
    }

    if (!personId || !ObjectId.isValid(personId)) {
      return {
        success: false,
        message: "Invalid Person ID",
        person: null,
      };
    }

    const person = await db.collection("persons").findOne({
      _id: new ObjectId(personId),
      createdBy: session.user.id,
    });

    if (!person) {
      return {
        success: false,
        message: "Person not found",
        person: null,
      };
    }

    return {
      success: true,
      message: "Person fetched successfully",
      person: serializePerson(person),
    };
  } catch (error) {
    console.error("Get Person Error:", error);

    return {
      success: false,
      message: "Failed to fetch person",
      person: null,
    };
  }
}

export async function getUserPersons() {
  const session = await getSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  try {
    const personsCollection = db.collection("persons");
    const casesCollection = db.collection("cases");

    // Fetch persons created by the current user.
    const persons = await personsCollection
      .find({ createdBy: session.user.id })
      .sort({ createdAt: -1 })
      .toArray();

    if (persons.length === 0) {
      return {
        success: true,
        message: "No persons found.",
        data: [],
      };
    }

    // Collect associated case IDs.
    const caseIds = [
      ...new Set(
        persons
          .map((person) => person.caseId?.toString())
          .filter((id): id is string => Boolean(id)),
      ),
    ];

    const validCaseIds = caseIds
      .filter((id) => ObjectId.isValid(id))
      .map((id) => new ObjectId(id));

    // Fetch associated cases owned by the current user.
    const cases = await casesCollection
      .find({
        _id: { $in: validCaseIds },
        creatorId: session.user.id,
      })
      .project({ title: 1 })
      .toArray();

    const caseMap = new Map(
      cases.map((item) => [item._id.toString(), item.title as string]),
    );

    // Convert MongoDB values into serializable values.
    const formattedPersons = persons.map((person) => {
      const caseId = person.caseId?.toString() ?? "";

      return {
        _id: person._id.toString(),
        caseId,
        caseTitle: caseMap.get(caseId) ?? "Unknown case",
        name: person.name ?? "",
        role: person.role ?? "",
        status: person.status ?? "unknown",
        description: person.description ?? "",
        tags: Array.isArray(person.tags) ? person.tags : [],
        createdBy: person.createdBy ?? "",
        createdAt: person.createdAt
          ? new Date(person.createdAt).toISOString()
          : null,
        updatedAt: person.updatedAt
          ? new Date(person.updatedAt).toISOString()
          : null,
      };
    });

    return {
      success: true,
      message: "Persons fetched successfully.",
      data: formattedPersons,
    };
  } catch (error) {
    console.error("Get user persons error:", error);

    return {
      success: false,
      message: "Failed to fetch persons.",
      data: [],
    };
  }
}

export async function deletePersonById(personId: string) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
      };
    }

    if (!personId || !ObjectId.isValid(personId)) {
      return {
        success: false,
        message: "Invalid Person ID",
      };
    }

    const personObjectId = new ObjectId(personId);
    const personsCollection = db.collection("persons");
    const evidencesCollection = db.collection("evidences");

    const person = await personsCollection.findOne({
      _id: personObjectId,
      createdBy: session.user.id,
    });

    if (!person) {
      return {
        success: false,
        message: "Person not found",
      };
    }

    const personEvidenceFilter = {
      createdBy: session.user.id,
      $or: [
        { personId },
        { personId: personObjectId },
        { personIds: personId },
        { personIds: personObjectId },
      ],
    };

    const personEvidences = await evidencesCollection
      .find(personEvidenceFilter, { projection: { "attachment.key": 1 } })
      .toArray();

    const attachmentKeys = personEvidences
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

    await evidencesCollection.deleteMany(personEvidenceFilter);

    // Delete the person.
    const result = await personsCollection.deleteOne({
      _id: personObjectId,
      createdBy: session.user.id,
    });

    if (result.deletedCount === 0) {
      return {
        success: false,
        message: "Failed to delete person",
      };
    }

    return {
      success: true,
      message: "Person deleted successfully",
      deleted: {
        persons: result.deletedCount,
      },
    };
  } catch (error) {
    console.error("Delete Person Error:", error);

    return {
      success: false,
      message: "Something went wrong while deleting person",
    };
  }
}

export async function updatePersonById({
  personId,
  payload,
}: {
  personId: string;
  payload: PersonPayload;
}) {
  try {
    const session = await getSession();

    if (!session?.user?.id) {
      return {
        success: false,
        message: "Not Authorized",
      };
    }

    if (!personId || !ObjectId.isValid(personId)) {
      return {
        success: false,
        message: "Invalid Person ID",
      };
    }

    if (!payload || typeof payload.name !== "string" || !payload.name.trim()) {
      return {
        success: false,
        message: "Person name is required",
      };
    }

    const allowedStatuses: PersonStatus[] = ["active", "inactive", "unknown"];

    if (!allowedStatuses.includes(payload.status)) {
      return {
        success: false,
        message: "Invalid person status",
      };
    }

    const tags = Array.isArray(payload.tags)
      ? [
          ...new Set(
            payload.tags
              .filter((tag): tag is string => typeof tag === "string")
              .map((tag) => tag.trim())
              .filter(Boolean),
          ),
        ]
      : [];

    const result = await db.collection("persons").updateOne(
      {
        _id: new ObjectId(personId),
        createdBy: session.user.id,
      },
      {
        $set: {
          name: payload.name.trim(),
          role: payload.role?.trim() || "",
          status: payload.status,
          description: payload.description?.trim() || "",
          tags,
          updatedAt: new Date(),
        },
      },
    );

    if (result.matchedCount === 0) {
      return {
        success: false,
        message: "Person not found",
      };
    }

    return {
      success: true,
      message: "Person updated successfully",
    };
  } catch (error) {
    console.error("Update Person Error:", error);

    return {
      success: false,
      message: "Something went wrong while updating person",
    };
  }
}
