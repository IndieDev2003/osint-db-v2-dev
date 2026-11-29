import { NextResponse } from "next/server";

import { createEvidenceUploadUrl } from "@/lib/server/evidences.server";

export const runtime = "nodejs";
export const maxDuration = 60;

export async function POST(request: Request) {
    try {
        const formData = await request.formData();

        const file = formData.get("file");
        const caseId = formData.get("caseId");

        if (!(file instanceof File) || typeof caseId !== "string") {
            return NextResponse.json(
                { success: false, message: "Invalid request" },
                { status: 400 }
            );
        }

        // Reuses your existing auth, validation, and key generation.
        const upload = await createEvidenceUploadUrl({
            caseId,
            fileName: file.name,
            contentType: file.type || "application/octet-stream",
            fileSize: file.size,
        });

        if (!upload.success || !upload.uploadUrl || !upload.key) {
            return NextResponse.json(upload, { status: 400 });
        }

        const put = await fetch(upload.uploadUrl, {
            method: "PUT",
            headers: { "Content-Type": upload.contentType },
            body: file,
        });

        if (!put.ok) {
            const text = await put.text();
            console.error("R2 proxy upload failed:", put.status, text);

            return NextResponse.json(
                { success: false, message: `R2 upload failed: ${put.status}` },
                { status: 502 }
            );
        }

        return NextResponse.json({
            success: true,
            key: upload.key,
            contentType: upload.contentType,
        });
    } catch (error) {
        console.error("Evidence upload proxy error:", error);

        return NextResponse.json(
            { success: false, message: "Upload failed" },
            { status: 500 }
        );
    }
}
