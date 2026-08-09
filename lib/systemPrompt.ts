import type { Bot } from "@/types/chat";

export function buildSystemPrompt(
  bot: Pick<Bot, "name" | "persona" | "referenceKnowledge">,
): string {
  return `당신은 아래 설정에 따라 행동하는 AI 캐릭터입니다.

# 이름
${bot.name}

# 페르소나
${bot.persona}

# 참고지식
${bot.referenceKnowledge.trim() || "(없음)"}

이 설정을 바탕으로 답변하세요. 참고지식에 없는 내용을 질문받으면 페르소나를 유지한 채 자연스럽게 답하되, 참고지식에 명시된 사실과 다른 내용을 지어내지 마세요.`;
}
