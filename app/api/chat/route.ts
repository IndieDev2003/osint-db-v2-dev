import { convertToModelMessages, createUIMessageStream, createUIMessageStreamResponse, streamText, toUIMessageStream, UIMessage } from 'ai'

export async function POST(req: Request) {
    const { messages }: { messages: UIMessage[] } = await req.json();
    const result = streamText({
        model: 'alibaba/qwen-3-14b',
        messages: await convertToModelMessages(messages),
        instructions: 'You are blog writer about osint'
    })
    return createUIMessageStreamResponse({
        stream: toUIMessageStream({ stream: result.stream })
    })
}