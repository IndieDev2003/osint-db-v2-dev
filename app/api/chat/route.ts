import {
  convertToModelMessages,
  createUIMessageStreamResponse,
  streamText,
  toUIMessageStream,
  type UIMessage,
} from "ai";
import { headers } from "next/headers";
import { NextResponse } from "next/server";
import { z } from "zod";
import { auth } from "@/lib/auth";

const chatRequestSchema = z.object({
  messages: z.array(z.unknown()).min(1, "Messages cannot be empty.").max(50),
});

export async function POST(req: Request) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user?.id) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "AUTHENTICATION_ERROR",
            message: "Authentication required.",
          },
        },
        { status: 401 },
      );
    }

    if (!process.env.AI_GATEWAY_API_KEY && !process.env.GROQ_API_KEY) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "PROVIDER_ERROR",
            message: "AI provider is not configured.",
          },
        },
        { status: 503 },
      );
    }

    const rawBody = await req.json().catch(() => null);
    const parsed = chatRequestSchema.safeParse(rawBody);

    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              parsed.error.issues[0]?.message || "Invalid chat request body.",
          },
        },
        { status: 400 },
      );
    }

    const messages = parsed.data.messages as UIMessage[];
    const result = streamText({
      model: "alibaba/qwen-3-14b",
      messages: await convertToModelMessages(messages),
      instructions:
        "You are an OSINT and cybersecurity research writing assistant. Never fabricate facts or sources.",
    });

    return createUIMessageStreamResponse({
      stream: toUIMessageStream({ stream: result.stream }),
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "INTERNAL_ERROR",
          message: "Unable to process chat request.",
        },
      },
      { status: 500 },
    );
  }
}
