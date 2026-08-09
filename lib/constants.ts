// PRD §6.1 — 참고지식은 매 요청마다 반복 전송되므로 비용/지연을 고려해 상한을 둔다.
export const MAX_REFERENCE_KNOWLEDGE_LENGTH = 4000;

// PRD §6.4-B — 로컬 저장 용량 보호를 위한 채팅방당 메시지 상한(초과분은 오래된 순 자동 삭제).
export const MAX_MESSAGES_PER_ROOM = 500;

// PRD §6.4-A — API로 보내는 컨텍스트의 휴리스틱 토큰 예산(정확한 토크나이저 미사용).
export const CONTEXT_TOKEN_BUDGET = 12000;

// 메시지당 role/포맷 오버헤드 보정치.
export const PER_MESSAGE_TOKEN_OVERHEAD = 4;

// 대화형 챗봇은 응답 속도·비용 균형상 Opus보다 Sonnet이 적합.
export const MODEL = "claude-sonnet-5";

export const MAX_OUTPUT_TOKENS = 4096;
