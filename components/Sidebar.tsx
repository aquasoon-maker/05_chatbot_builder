"use client";

import type { Bot, ChatRoom } from "@/types/chat";

interface SidebarProps {
  bots: Bot[];
  chatRooms: ChatRoom[];
  selectedBotId: string | null;
  onSelectBot: (botId: string) => void;
  onCreateBot: () => void;
  onEditBot: (bot: Bot) => void;
  onDeleteBot: (bot: Bot) => void;
  open: boolean;
  onClose: () => void;
}

function lastMessagePreview(room: ChatRoom | undefined): string {
  const last = room?.messages.at(-1);
  if (!last) return "새 대화를 시작해보세요";
  return last.content.length > 40 ? `${last.content.slice(0, 40)}…` : last.content;
}

export function Sidebar({
  bots,
  chatRooms,
  selectedBotId,
  onSelectBot,
  onCreateBot,
  onEditBot,
  onDeleteBot,
  open,
  onClose,
}: SidebarProps) {
  const roomByBotId = new Map(chatRooms.map((room) => [room.botId, room]));

  const withRoom = bots
    .filter((bot) => roomByBotId.has(bot.id))
    .sort((a, b) => roomByBotId.get(b.id)!.updatedAt.localeCompare(roomByBotId.get(a.id)!.updatedAt));

  const withoutRoom = bots
    .filter((bot) => !roomByBotId.has(bot.id))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const sortedBots = [...withRoom, ...withoutRoom];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 z-30 bg-black/60 md:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex w-72 flex-col border-r border-sidebar-panel-border bg-sidebar-panel-background transition-transform duration-200 ease-in-out md:static md:translate-x-0 ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex items-center justify-between border-b border-sidebar-panel-divider px-5 py-5">
          <h1 className="text-lg font-semibold text-sidebar-panel-foreground">내 챗봇</h1>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCreateBot}
              aria-label="새 봇 만들기"
              className="flex h-9 w-9 items-center justify-center rounded-full bg-sidebar-panel-accent text-white transition-colors hover:bg-sidebar-panel-accent-hover"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path
                  d="M12 5v14M5 12h14"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label="챗봇 목록 닫기"
              className="flex h-9 w-9 items-center justify-center rounded-full text-sidebar-panel-foreground-muted hover:bg-sidebar-panel-hover hover:text-sidebar-panel-foreground md:hidden"
            >
              <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4" aria-hidden="true">
                <path
                  d="M6 6l12 12M18 6L6 18"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                />
              </svg>
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-3">
          {sortedBots.length === 0 ? (
            <p className="px-3 py-6 text-center text-sm text-sidebar-panel-foreground-muted">
              아직 만든 봇이 없어요. + 버튼으로 첫 봇을 만들어보세요.
            </p>
          ) : (
            <ul className="space-y-1">
              {sortedBots.map((bot) => {
                const room = roomByBotId.get(bot.id);
                const isSelected = bot.id === selectedBotId;
                return (
                  <li key={bot.id}>
                    <div
                      className={`group flex cursor-pointer items-start gap-3 rounded-2xl px-3 py-3 transition-colors ${
                        isSelected ? "bg-sidebar-panel-selected" : "hover:bg-sidebar-panel-hover"
                      }`}
                      onClick={() => onSelectBot(bot.id)}
                    >
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-sidebar-panel-accent">
                        <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5 text-white" aria-hidden="true">
                          <path
                            d="M21 11.5a8.5 8.5 0 0 1-11.9 7.8L4 21l1.7-5.1A8.5 8.5 0 1 1 21 11.5Z"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinejoin="round"
                          />
                        </svg>
                      </div>
                      <div className="min-w-0 flex-1 pt-0.5">
                        <p className="truncate text-sm font-semibold text-sidebar-panel-foreground">
                          {bot.name}
                        </p>
                        <p className="truncate text-xs text-sidebar-panel-foreground-muted">
                          {lastMessagePreview(room)}
                        </p>
                      </div>
                      <div className="hidden shrink-0 gap-1 pt-0.5 group-hover:flex">
                        <button
                          type="button"
                          aria-label="봇 수정"
                          onClick={(e) => {
                            e.stopPropagation();
                            onEditBot(bot);
                          }}
                          className="rounded px-1.5 py-0.5 text-xs text-sidebar-panel-foreground-muted hover:text-sidebar-panel-foreground"
                        >
                          수정
                        </button>
                        <button
                          type="button"
                          aria-label="봇 삭제"
                          onClick={(e) => {
                            e.stopPropagation();
                            onDeleteBot(bot);
                          }}
                          className="rounded px-1.5 py-0.5 text-xs text-red-400 hover:text-red-300"
                        >
                          삭제
                        </button>
                      </div>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      </aside>
    </>
  );
}
