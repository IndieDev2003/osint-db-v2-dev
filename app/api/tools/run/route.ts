import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { db } from "@/lib/config/db";
import { ensureDatabaseIndexes } from "@/lib/config/indexes";
import { AppError, formatApiError } from "@/lib/errors";
import { executeServerTool } from "@/lib/osint/engine";
import { checkRateLimit } from "@/lib/security/rate-limit";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const runToolBodySchema = z.object({
  toolSlug: z.string().trim().min(1).max(80),
  target: z.string().trim().min(1).max(2048),
});

export async function POST(request: Request) {
  try {
    const reqHeaders = await headers();
    const session = await auth.api
      .getSession({ headers: reqHeaders })
      .catch(() => null);

    const forwardedFor = reqHeaders.get("x-forwarded-for");
    const clientIp =
      forwardedFor?.split(",")[0]?.trim() ||
      reqHeaders.get("x-real-ip") ||
      "anonymous";

    const rateKey = session?.user?.id
      ? `tools:user:${session.user.id}`
      : `tools:ip:${clientIp}`;
    const limit = session?.user?.id ? 60 : 20;

    const rate = checkRateLimit(rateKey, { limit, windowMs: 60_000 });
    if (!rate.allowed) {
      throw new AppError(
        "RATE_LIMITED",
        "Rate limit exceeded for OSINT lookups. Please wait a minute before retrying.",
      );
    }

    const rawBody = await request.json().catch(() => null);
    const parsed = runToolBodySchema.safeParse(rawBody);
    if (!parsed.success) {
      throw new AppError(
        "VALIDATION_ERROR",
        parsed.error.issues[0]?.message || "Invalid tool request.",
      );
    }

    const result = await executeServerTool(
      parsed.data.toolSlug,
      parsed.data.target,
    );

    if (session?.user?.id) {
      void ensureDatabaseIndexes()
        .then(() =>
          db.collection("toolExecutions").insertOne({
            userId: session.user.id,
            toolId: result.toolId,
            toolName: result.toolName,
            category: result.category,
            input: result.input,
            status: result.status,
            summary: result.summary,
            durationMs: result.durationMs,
            createdAt: new Date(),
          }),
        )
        .catch((err) => {
          console.error("Tool execution history log warning:", err);
        });
    }

    return NextResponse.json(
      { success: true, result },
      {
        status: 200,
        headers: {
          "X-RateLimit-Remaining": String(rate.remaining),
        },
      },
    );
  } catch (error) {
    const { status, body } = formatApiError(error);
    return NextResponse.json(body, { status });
  }
}
