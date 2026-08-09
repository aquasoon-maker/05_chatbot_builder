import "server-only";

import Anthropic from "@anthropic-ai/sdk";

export function hasApiKey(): boolean {
  return Boolean(process.env.ANTHROPIC_API_KEY);
}

export function getAnthropicClient(): Anthropic {
  return new Anthropic(); // ANTHROPIC_API_KEY를 SDK가 자동으로 읽는다.
}
