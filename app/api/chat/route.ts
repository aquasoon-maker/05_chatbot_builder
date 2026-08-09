import { NextRequest } from "next/server";
import { getAnthropicClient, hasApiKey } from "@/lib/anthropic";
import { buildSystemPrompt } from "@/lib/systemPrompt";
import { trimMessagesToBudget } from "@/lib/contextWindow";
import { MODEL, MAX_OUTPUT_TOKENS } from "@/lib/constants";
import type { Message } from "@/types/chat";

interface ChatRequestBody {
  bot: { name: string; persona: string; referenceKnowledge: string };
  messages: Message[];
}

function sseLine(payload: unknown): string {
  return `data: ${JSON.stringify(payload)}\n\n`;
}

export async function POST(request: NextRequest) {
  if (!hasApiKey()) {
    return new Response(
      sseLine({ type: "error", message: "ANTHROPIC_API_KEY가 설정되지 않았습니다." }),
      { status: 500, headers: { "Content-Type": "text/event-stream; charset=utf-8" } },
    );
  }

  const { bot, messages }: ChatRequestBody = await request.json();
  const systemPrompt = buildSystemPrompt(bot);
  const trimmed = trimMessagesToBudget(systemPrompt, messages);

  const client = getAnthropicClient();
  // signal을 전달하면 클라이언트 연결이 끊기는 즉시 Anthropic으로 가는 실제
  // HTTP 요청도 중단된다 — 중단 후 불필요한 토큰 생성을 막는 핵심 경로.
  const messageStream = client.messages.stream(
    {
      model: MODEL,
      max_tokens: MAX_OUTPUT_TOKENS,
      system: systemPrompt,
      messages: trimmed.map(({ role, content }) => ({ role, content })),
    },
    { signal: request.signal },
  );

  const encoder = new TextEncoder();
  const stream = new ReadableStream({
    start(controller) {
      let closed = false;
      const close = () => {
        if (closed) return;
        closed = true;
        try {
          controller.close();
        } catch {
          // 이미 닫힌 경우 무시
        }
      };

      messageStream.on("text", (delta) => {
        if (closed) return;
        controller.enqueue(encoder.encode(sseLine({ type: "delta", text: delta })));
      });
      messageStream.on("end", () => {
        if (closed) return;
        controller.enqueue(encoder.encode(sseLine({ type: "done" })));
        close();
      });
      messageStream.on("error", (error) => {
        if (closed) return;
        controller.enqueue(encoder.encode(sseLine({ type: "error", message: String(error) })));
        close();
      });
      messageStream.on("abort", () => {
        // 사용자가 중단시킨 정상 흐름 — 에러로 전송하지 않고 조용히 스트림만 닫는다.
        close();
      });
    },
    cancel() {
      // Next.js 런타임이 브라우저 연결 종료를 감지했을 때 실제로 호출을
      // 보장하는 경로 — signal 전달과 별개로 반드시 필요하다.
      messageStream.abort();
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream; charset=utf-8",
      "Cache-Control": "no-cache, no-transform",
    },
  });
}
