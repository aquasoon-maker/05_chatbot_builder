"use client";

import { useEffect, useRef, useState } from "react";
import { appendMessage, resetChatRoom } from "@/lib/storage";
import { streamChat } from "@/lib/chatClient";
import { MessageBubble } from "@/components/MessageBubble";
import { MessageInput } from "@/components/MessageInput";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import type { Bot, ChatRoom, Message } from "@/types/chat";

interface ChatPaneProps {
  bot: Bot;
  chatRoom: ChatRoom;
  onChatRoomChange: (room: ChatRoom) => void;
}

export function ChatPane({ bot, chatRoom, onChatRoomChange }: ChatPaneProps) {
  // 이 컴포넌트는 부모에서 `key={bot.id}`로 렌더링되어, 봇을 전환할 때마다
  // 완전히 새로 마운트된다 — 그래서 초기값만 잡아주면 되고 별도 동기화 effect가 필요 없다.
  const [messages, setMessages] = useState<Message[]>(chatRoom.messages);
  const [isStreaming, setIsStreaming] = useState(false);
  const [draftText, setDraftText] = useState("");
  const [abortedTimestamp, setAbortedTimestamp] = useState<string | null>(null);
  const [errorText, setErrorText] = useState<string | null>(null);
  const [resetOpen, setResetOpen] = useState(false);
  const abortControllerRef = useRef<AbortController | null>(null);

  useEffect(() => {
    // 다른 봇으로 전환되어 이 컴포넌트가 언마운트되면 진행 중이던 스트림을 중단한다.
    return () => {
      abortControllerRef.current?.abort();
    };
  }, []);

  const persist = (message: Message) => {
    const updatedRoom = appendMessage(chatRoom.id, message);
    onChatRoomChange(updatedRoom);
    return updatedRoom;
  };

  const handleSend = async (text: string) => {
    setErrorText(null);
    setAbortedTimestamp(null);

    const userMessage: Message = {
      role: "user",
      content: text,
      timestamp: new Date().toISOString(),
    };
    const roomAfterUser = persist(userMessage);
    setMessages(roomAfterUser.messages);

    const controller = new AbortController();
    abortControllerRef.current = controller;
    setIsStreaming(true);
    setDraftText("");

    let accumulated = "";
    let aborted = false;

    try {
      await streamChat({
        bot: { name: bot.name, persona: bot.persona, referenceKnowledge: bot.referenceKnowledge },
        messages: roomAfterUser.messages.map(({ role, content }) => ({ role, content })),
        signal: controller.signal,
        onDelta: (delta) => {
          accumulated += delta;
          setDraftText(accumulated);
        },
      });
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") {
        aborted = true;
      } else {
        setErrorText(error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.");
      }
    } finally {
      abortControllerRef.current = null;
      setIsStreaming(false);
      setDraftText("");

      if (accumulated.trim()) {
        const assistantMessage: Message = {
          role: "assistant",
          content: accumulated,
          timestamp: new Date().toISOString(),
        };
        const roomAfterAssistant = persist(assistantMessage);
        setMessages(roomAfterAssistant.messages);
        if (aborted) setAbortedTimestamp(assistantMessage.timestamp);
      }
    }
  };

  const handleStop = () => {
    abortControllerRef.current?.abort();
  };

  const handleResetConfirm = () => {
    const clearedRoom = resetChatRoom(chatRoom.id);
    onChatRoomChange(clearedRoom);
    setMessages(clearedRoom.messages);
    setResetOpen(false);
  };

  const showTypingIndicator = isStreaming && draftText.length === 0;

  return (
    <div className="flex h-full flex-col">
      <header className="flex items-center justify-between border-b border-chat-header-border bg-chat-header-background px-4 py-3 backdrop-blur-sm">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-chat-accent/20 text-chat-accent">
            <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
              <path
                d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"
                fill="currentColor"
              />
            </svg>
          </span>
          <h2 className="text-sm font-medium text-chat-foreground">{bot.name}</h2>
        </div>
        <button
          type="button"
          onClick={() => setResetOpen(true)}
          className="text-xs text-chat-foreground-muted hover:text-chat-foreground"
        >
          대화 초기화
        </button>
      </header>

      <div className="flex-1 space-y-3 overflow-y-auto bg-linear-to-br from-chat-background to-chat-background-end p-4">
        {messages.length === 0 && !isStreaming ? (
          <div className="flex h-full flex-col items-center justify-center gap-2 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-chat-accent/15 text-chat-accent">
              <svg viewBox="0 0 24 24" fill="none" className="h-6 w-6" aria-hidden="true">
                <path
                  d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9L12 3z"
                  fill="currentColor"
                />
              </svg>
            </span>
            <p className="text-base font-medium text-chat-foreground">대화를 시작해보세요</p>
            <p className="max-w-xs text-sm text-chat-foreground-muted">
              {bot.name}에게 메시지를 보내보세요.
            </p>
          </div>
        ) : (
          messages.map((message, index) => (
            <MessageBubble
              key={`${message.timestamp}-${index}`}
              message={message}
              botName={bot.name}
              aborted={message.timestamp === abortedTimestamp}
            />
          ))
        )}
        {showTypingIndicator && (
          <div className="flex justify-start">
            <div className="flex items-center gap-1.5 rounded-2xl rounded-tl-none border border-bubble-assistant-border bg-bubble-assistant px-4 py-3">
              <span className="chat-typing-dot h-2 w-2 rounded-full bg-chat-accent [animation-delay:0ms]" />
              <span className="chat-typing-dot h-2 w-2 rounded-full bg-chat-accent [animation-delay:200ms]" />
              <span className="chat-typing-dot h-2 w-2 rounded-full bg-chat-accent [animation-delay:400ms]" />
            </div>
          </div>
        )}
        {isStreaming && draftText.length > 0 && (
          <MessageBubble message={{ role: "assistant", content: draftText }} botName={bot.name} />
        )}
        {errorText && (
          <p className="rounded-md bg-red-50 px-3 py-2 text-xs text-red-600">{errorText}</p>
        )}
      </div>

      <MessageInput isStreaming={isStreaming} onSend={handleSend} onStop={handleStop} />

      <ConfirmDialog
        open={resetOpen}
        title="대화를 초기화할까요?"
        description="이 채팅방의 모든 메시지가 삭제됩니다. 봇 설정은 그대로 유지됩니다."
        confirmLabel="초기화"
        onConfirm={handleResetConfirm}
        onCancel={() => setResetOpen(false)}
      />
    </div>
  );
}
