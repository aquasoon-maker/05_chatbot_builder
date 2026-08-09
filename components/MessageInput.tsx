"use client";

import { useState, type KeyboardEvent } from "react";

interface MessageInputProps {
  disabled?: boolean;
  isStreaming: boolean;
  onSend: (text: string) => void;
  onStop: () => void;
}

export function MessageInput({ disabled, isStreaming, onSend, onStop }: MessageInputProps) {
  const [value, setValue] = useState("");

  const handleSend = () => {
    const text = value.trim();
    if (!text) return;
    onSend(text);
    setValue("");
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      if (!isStreaming) handleSend();
    }
  };

  return (
    <div className="border-t border-chat-input-border bg-chat-header-background p-3 backdrop-blur-sm">
      <div className="relative flex items-end">
        <textarea
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={handleKeyDown}
          disabled={disabled}
          placeholder="메시지를 입력하세요 (Shift+Enter로 줄바꿈)"
          rows={1}
          className="max-h-40 w-full resize-none rounded-3xl border border-chat-input-border bg-chat-input-background py-3 pl-4 pr-12 text-sm text-chat-foreground placeholder:text-chat-foreground-muted focus:outline-none focus:ring-2 focus:ring-chat-accent/70 disabled:opacity-50"
        />
        {isStreaming ? (
          <button
            type="button"
            onClick={onStop}
            aria-label="중단"
            className="absolute right-1.5 bottom-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-red-600 text-white hover:bg-red-500"
          >
            <span className="h-2.5 w-2.5 rounded-sm bg-white" />
          </button>
        ) : (
          <button
            type="button"
            onClick={handleSend}
            disabled={disabled || !value.trim()}
            aria-label="전송"
            className="absolute right-1.5 bottom-1.5 flex h-9 w-9 items-center justify-center rounded-full bg-chat-accent text-white transition-colors hover:bg-chat-accent-hover disabled:cursor-not-allowed disabled:bg-chat-input-background disabled:text-chat-foreground-muted"
          >
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path
                d="M4 12L20 4L13 20L11 13L4 12Z"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinejoin="round"
                strokeLinecap="round"
                fill="currentColor"
              />
            </svg>
          </button>
        )}
      </div>
    </div>
  );
}
