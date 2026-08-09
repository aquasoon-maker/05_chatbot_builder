import type { Message } from "@/types/chat";

interface MessageBubbleProps {
  message: Pick<Message, "role" | "content">;
  botName?: string;
  aborted?: boolean;
}

export function MessageBubble({ message, botName, aborted }: MessageBubbleProps) {
  const isUser = message.role === "user";

  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`flex max-w-[80%] flex-col gap-1 ${isUser ? "items-end" : "items-start"}`}>
        {!isUser && botName && (
          <span className="px-1 text-xs text-chat-foreground-muted">{botName}</span>
        )}
        <div
          className={
            isUser
              ? "chat-bubble-animate whitespace-pre-wrap break-words rounded-2xl rounded-tr-none bg-bubble-user px-3.5 py-2.5 text-sm text-bubble-user-foreground shadow-sm"
              : "chat-bubble-animate whitespace-pre-wrap break-words rounded-2xl rounded-tl-none border border-bubble-assistant-border bg-bubble-assistant px-3.5 py-2.5 text-sm text-bubble-assistant-foreground backdrop-blur-sm"
          }
        >
          {message.content || " "}
        </div>
        {aborted && <span className="px-1 text-xs text-chat-foreground-muted/70">(중단됨)</span>}
      </div>
    </div>
  );
}
