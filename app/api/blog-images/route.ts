import { PutObjectCommand } from "@aws-sdk/client-s3";
import { fileTypeFromBuffer } from "file-type";
import { headers } from "next/headers";
import { type NextRequest, NextResponse } from "next/server";

import { auth } from "@/lib/auth";
import { getR2BucketName, getR2Client } from "@/lib/server/r2.server";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function POST(request: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json(
        { error: "Authentication required." },
        { status: 401 },
      );
    }

    if (!session.user.emailVerified) {
      return NextResponse.json(
        { error: "Verify your email first." },
        { status: 403 },
      );
    }

    const formData = await request.formData();

    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Image file required." },
        { status: 400 },
      );
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        { error: "Image must be smaller than 5 MB." },
        { status: 400 },
      );
    }

    const buffer = Buffer.from(await file.arrayBuffer());

    const detected = await fileTypeFromBuffer(buffer);

    if (!detected || !allowedTypes.includes(detected.mime)) {
      return NextResponse.json(
        { error: "Unsupported image format." },
        { status: 400 },
      );
    }

    const key = `blogs/${session.user.id}/${crypto.randomUUID()}.${detected.ext}`;

    await getR2Client().send(
      new PutObjectCommand({
        Bucket: getR2BucketName(),
        Key: key,
        Body: buffer,
        ContentType: detected.mime,
        ContentLength: buffer.length,
        CacheControl: "public, max-age=31536000, immutable",
      }),
    );

    const publicBaseUrl = process.env.R2_PUBLIC_URL?.replace(/\/$/, "");
    if (!publicBaseUrl) {
      return NextResponse.json(
        { error: "R2_PUBLIC_URL is not configured." },
        { status: 500 },
      );
    }

    const publicUrl = `${publicBaseUrl}/${key}`;

    return NextResponse.json({
      success: true,
      url: publicUrl,
    });
  } catch (error) {
    console.error("Blog image upload:", error);

    return NextResponse.json(
      { error: "Image upload failed." },
      { status: 500 },
    );
  }
}
