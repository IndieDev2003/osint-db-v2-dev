import "server-only"

import { S3Client } from "@aws-sdk/client-s3";

let r2Client: S3Client | null = null;

export function getR2Client(): S3Client {
    if (r2Client) {
        return r2Client;
    }

    const accountId = process.env.CLOUDFLARE_ACCOUNT_ID;
    const accessKeyId = process.env.R2_ACCESS_KEY_ID;
    const secretAccessKey = process.env.R2_SECRET_ACCESS_KEY;

    if (!accountId || !accessKeyId || !secretAccessKey) {
        throw new Error("Missing Cloudflare R2 environment variables");
    }

    r2Client = new S3Client({
        region: "auto",
        endpoint: `https://${accountId}.r2.cloudflarestorage.com`,
        forcePathStyle: true,
        requestChecksumCalculation: "WHEN_REQUIRED",
        credentials: {
            accessKeyId,
            secretAccessKey,
        },
    });

    return r2Client;
}

export function getR2BucketName(): string {
    const bucketName = process.env.R2_BUCKET_NAME;

    if (!bucketName) {
        throw new Error("R2_BUCKET_NAME is not configured");
    }

    return bucketName;
}
