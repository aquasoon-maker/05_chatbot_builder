import { CONTEXT_TOKEN_BUDGET, PER_MESSAGE_TOKEN_OVERHEAD } from "@/lib/constants";
import { estimateTokens } from "@/lib/tokenEstimate";
import type { Message } from "@/types/chat";

// Sliding window: 시스템 프롬프트는 항상 유지하고, 오래된 메시지부터 잘라내
// 최근 메시지가 토큰 예산 안에 들어오게 한다(PRD §6.4-A). 로컬 저장 데이터는
// 건드리지 않고, API로 보내는 페이로드만 잘라낸다.
export function trimMessagesToBudget(
  systemPrompt: string,
  messages: Message[],
  budget: number = CONTEXT_TOKEN_BUDGET,
): Message[] {
  let remaining = budget - estimateTokens(systemPrompt);
  const result: Message[] = [];

  for (let i = messages.length - 1; i >= 0; i--) {
    const cost = estimateTokens(messages[i].content) + PER_MESSAGE_TOKEN_OVERHEAD;
    // 최신 메시지 1개는 예산을 초과하더라도 반드시 포함한다 — 봇이 사용자의
    // 직전 발화에는 응답할 수 있어야 한다.
    if (cost > remaining && result.length > 0) break;
    result.unshift(messages[i]);
    remaining -= cost;
    if (remaining <= 0) break;
  }

  return result;
}
