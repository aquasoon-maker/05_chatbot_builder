interface StreamChatArgs {
  bot: { name: string; persona: string; referenceKnowledge: string };
  messages: { role: "user" | "assistant"; content: string }[];
  signal: AbortSignal;
  onDelta: (text: string) => void;
}

// 서버(app/api/chat/route.ts)가 보내는 커스텀 SSE(`data: {...}\n\n`)를 파싱한다.
// AbortController로 중단되면 fetch가 "AbortError"로 reject되는데, 이는 호출자가
// 정상적인 중단으로 처리해야 한다(에러 아님).
export async function streamChat({ bot, messages, signal, onDelta }: StreamChatArgs): Promise<void> {
  const res = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ bot, messages }),
    signal,
  });

  if (!res.ok || !res.body) {
    throw new Error(`요청 실패: ${res.status}`);
  }

  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = "";

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    buffer += decoder.decode(value, { stream: true });

    const events = buffer.split("\n\n");
    buffer = events.pop() ?? "";

    for (const raw of events) {
      const line = raw.trim();
      if (!line.startsWith("data:")) continue;
      const payload = JSON.parse(line.slice(5).trim());
      if (payload.type === "delta") onDelta(payload.text);
      else if (payload.type === "error") throw new Error(payload.message);
      // "done"은 별도 처리 불필요 — 서버가 스트림을 닫으면 read 루프가 자연히 종료된다.
    }
  }
}
