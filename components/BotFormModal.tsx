"use client";

import { useState, type FormEvent } from "react";
import { MAX_REFERENCE_KNOWLEDGE_LENGTH } from "@/lib/constants";
import type { Bot } from "@/types/chat";

interface BotFormModalProps {
  initialBot?: Bot | null; // null/undefined => 생성 모드
  onSubmit: (input: { name: string; persona: string; referenceKnowledge: string }) => void;
  onCancel: () => void;
}

// 부모가 이 컴포넌트를 조건부로 마운트/언마운트한다(열릴 때만 렌더링).
// 그래서 폼 상태는 마운트 시점의 initialBot으로 한 번만 초기화하면 되고
// 별도의 리셋 effect가 필요 없다.
export function BotFormModal({ initialBot, onSubmit, onCancel }: BotFormModalProps) {
  const [name, setName] = useState(initialBot?.name ?? "");
  const [persona, setPersona] = useState(initialBot?.persona ?? "");
  const [referenceKnowledge, setReferenceKnowledge] = useState(initialBot?.referenceKnowledge ?? "");

  const overLimit = referenceKnowledge.length > MAX_REFERENCE_KNOWLEDGE_LENGTH;
  const canSave = name.trim().length > 0 && !overLimit;

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!canSave) return;
    onSubmit({
      name: name.trim(),
      persona: persona.trim(),
      referenceKnowledge: referenceKnowledge.trim(),
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={onCancel}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-md flex-col gap-4 overflow-y-auto rounded-lg bg-background p-5 shadow-lg"
      >
        <h2 className="text-base font-semibold">{initialBot ? "봇 수정" : "새 봇 만들기"}</h2>

        <label className="flex flex-col gap-1 text-sm">
          이름
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-md border border-sidebar-border px-3 py-2 text-sm"
            placeholder="예: 다정한 상담사"
            required
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          페르소나 (성격 · 역할)
          <textarea
            value={persona}
            onChange={(e) => setPersona(e.target.value)}
            className="min-h-24 rounded-md border border-sidebar-border px-3 py-2 text-sm"
            placeholder="예: 항상 존댓말을 쓰고 공감을 먼저 표현하는 상담사"
          />
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <div className="flex items-center justify-between">
            <span>참고지식</span>
            <span className={overLimit ? "text-red-600" : "text-foreground/50"}>
              {referenceKnowledge.length.toLocaleString()} /{" "}
              {MAX_REFERENCE_KNOWLEDGE_LENGTH.toLocaleString()}자
            </span>
          </div>
          <textarea
            value={referenceKnowledge}
            onChange={(e) => setReferenceKnowledge(e.target.value)}
            className={`min-h-32 rounded-md border px-3 py-2 text-sm ${
              overLimit ? "border-red-500" : "border-sidebar-border"
            }`}
            placeholder="봇이 답변할 때 참고할 배경 지식을 붙여넣으세요."
          />
          {overLimit && (
            <p className="text-xs text-red-600">
              참고지식은 최대 {MAX_REFERENCE_KNOWLEDGE_LENGTH.toLocaleString()}자까지 입력할 수
              있습니다.
            </p>
          )}
        </label>

        <div className="mt-2 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="rounded-md px-3 py-1.5 text-sm hover:bg-sidebar-background"
          >
            취소
          </button>
          <button
            type="submit"
            disabled={!canSave}
            className="rounded-md bg-blue-600 px-3 py-1.5 text-sm text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            저장
          </button>
        </div>
      </form>
    </div>
  );
}
