import { ObjectId } from "mongodb";

type RelationshipType =
    | "OWNS"
    | "USES"
    | "WORKS_FOR"
    | "REGISTERED"
    | "HOSTED_ON"
    | "RESOLVES_TO"
    | "CONNECTED_TO"
    | "ASSOCIATED_WITH"
    | "LOCATED_AT"
    | "COMMUNICATED_WITH"
    | "CUSTOM";

interface RelationshipDocument {
    _id: ObjectId;

    sourceEntityId: ObjectId;
    targetEntityId: ObjectId;

    type: RelationshipType;
    label?: string;

    description?: string;

    properties?: Record<string, unknown>;

    evidenceIds: ObjectId[];

    confidence?: number;

    createdBy: ObjectId;
    createdAt: Date;
    updatedAt: Date;
}

export default RelationshipDocument