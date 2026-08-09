// 정확한 토크나이저 없이 문자 단위 휴리스틱으로 근사한다(PRD §6.4-A).
// 영숫자는 약 0.25토큰/문자, 그 외(한글 등)는 약 1토큰/문자로 어림한다.
export function estimateTokens(text: string): number {
  let tokens = 0;
  for (const ch of text) {
    tokens += /[a-zA-Z0-9]/.test(ch) ? 0.25 : 1;
  }
  return Math.ceil(tokens);
}
