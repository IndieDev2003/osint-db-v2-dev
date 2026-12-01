import { ObjectId } from "mongodb";

interface CaseEntityDocument {
    _id: ObjectId;
    caseId: ObjectId;
    entityId: ObjectId;

    addedBy: ObjectId;
    notes?: string;

    createdAt: Date;
}
export default CaseEntityDocument