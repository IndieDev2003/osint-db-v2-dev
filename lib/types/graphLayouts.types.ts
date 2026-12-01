import { ObjectId } from "mongodb";

interface GraphLayoutDocument {
    _id: ObjectId;

    caseId: ObjectId;
    userId: ObjectId;

    name: string;

    nodes: Array<{
        entityId: ObjectId;
        position: {
            x: number;
            y: number;
        };
    }>;

    viewport: {
        x: number;
        y: number;
        zoom: number;
    };

    createdAt: Date;
    updatedAt: Date;
}

export default GraphLayoutDocument