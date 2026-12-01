import { ObjectId } from "mongodb";

type EntityType =
    | "person"
    | "organization"
    | "company"
    | "email"
    | "phone"
    | "domain"
    | "ip_address"
    | "url"
    | "username"
    | "social_account"
    | "location"
    | "file"
    | "device"
    | "other";

interface EntityDocument {
    _id: ObjectId;
    name: string;
    type: EntityType;

    description?: string;

    attributes: Record<string, unknown>;

    tags: string[];

    createdBy: ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export type { EntityType, EntityDocument };