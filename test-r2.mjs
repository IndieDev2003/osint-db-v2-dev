import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";

const s3 = new S3Client({
    region: "auto",
    endpoint: `https://${process.env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    forcePathStyle: true,
    credentials: {
        accessKeyId: 'a4ae43d1cf011b6e5cb68fd9ab1a2f3b',
        secretAccessKey: '7b06b18195a2b00d92e2e223b0142ec51f7cd8380f7f75cbd6d95fa566fc39b6',
    },
});

try {
    await s3.send(new PutObjectCommand({
        Bucket: process.env.R2_BUCKET_NAME,
        Key: "connection-test.txt",
        Body: "hello",
        ContentType: "text/plain",
    }));
    console.log("OK — credentials and bucket are correct");
} catch (err) {
    console.error("FAILED:", err.name, err.message);
}
