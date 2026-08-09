"use client";

import { useEffect, useState } from "react";
import {
  createBot,
  deleteBot,
  ensureTemplateBotsSeeded,
  getBots,
  getChatRooms,
  getOrCreateChatRoomForBot,
  updateBot,
} from "@/lib/storage";
import { Sidebar } from "@/components/Sidebar";
import { ChatPane } from "@/components/ChatPane";
import { BotFormModal } from "@/components/BotFormModal";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { EmptyState } from "@/components/EmptyState";
import type { Bot, ChatRoom } from "@/types/chat";

export default function Home() {
  const [hydrated, setHydrated] = useState(false);
  const [bots, setBots] = useState<Bot[]>([]);
  const [chatRooms, setChatRooms] = useState<ChatRoom[]>([]);
  const [selectedBotId, setSelectedBotId] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState(false);
  const [editingBot, setEditingBot] = useState<Bot | null>(null);
  const [botToDelete, setBotToDelete] = useState<Bot | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    // localStorage는 서버에 존재하지 않으므로, 마운트 후 클라이언트에서만 읽어
    // hydration mismatch를 피한다. 외부 저장소를 최초 1회 동기화하는 정당한
    // 용도이므로 아래 규칙을 의도적으로 비활성화한다.
    ensureTemplateBotsSeeded();
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setBots(getBots());
    setChatRooms(getChatRooms());
    setHydrated(true);
  }, []);

  const selectedBot = bots.find((bot) => bot.id === selectedBotId) ?? null;
  const selectedRoom = chatRooms.find((room) => room.botId === selectedBotId) ?? null;

  const handleSelectBot = (botId: string) => {
    const room = getOrCreateChatRoomForBot(botId);
    setChatRooms((prev) => {
      const exists = prev.some((r) => r.id === room.id);
      return exists ? prev.map((r) => (r.id === room.id ? room : r)) : [...prev, room];
    });
    setSelectedBotId(botId);
    setSidebarOpen(false);
  };

  const handleChatRoomChange = (room: ChatRoom) => {
    setChatRooms((prev) => prev.map((r) => (r.id === room.id ? room : r)));
  };

  const handleCreateBot = () => {
    setEditingBot(null);
    setFormOpen(true);
  };

  const handleEditBot = (bot: Bot) => {
    setEditingBot(bot);
    setFormOpen(true);
  };

  const handleSubmitBotForm = (input: { name: string; persona: string; referenceKnowledge: string }) => {
    if (editingBot) {
      const updated = updateBot(editingBot.id, input);
      if (updated) {
        setBots((prev) => prev.map((bot) => (bot.id === updated.id ? updated : bot)));
      }
    } else {
      const created = createBot(input);
      setBots((prev) => [...prev, created]);
      handleSelectBot(created.id);
    }
    setFormOpen(false);
    setEditingBot(null);
  };

  const handleConfirmDelete = () => {
    if (!botToDelete) return;
    deleteBot(botToDelete.id);
    setBots((prev) => prev.filter((bot) => bot.id !== botToDelete.id));
    setChatRooms((prev) => prev.filter((room) => room.botId !== botToDelete.id));
    if (selectedBotId === botToDelete.id) setSelectedBotId(null);
    setBotToDelete(null);
  };

  if (!hydrated) {
    return <div className="flex flex-1" />;
  }

  return (
    <div className="flex flex-1 overflow-hidden">
      <Sidebar
        bots={bots}
        chatRooms={chatRooms}
        selectedBotId={selectedBotId}
        onSelectBot={handleSelectBot}
        onCreateBot={handleCreateBot}
        onEditBot={handleEditBot}
        onDeleteBot={setBotToDelete}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <main className="flex flex-1 flex-col overflow-hidden">
        <div className="flex items-center gap-2 border-b border-sidebar-border px-4 py-3 md:hidden">
          <button
            type="button"
            onClick={() => setSidebarOpen(true)}
            aria-label="챗봇 목록 열기"
            className="flex h-7 w-7 items-center justify-center rounded-full text-foreground/70 hover:bg-sidebar-background"
          >
            ☰
          </button>
          <span className="truncate text-sm font-medium">{selectedBot?.name ?? "내 챗봇"}</span>
        </div>

        <div className="flex-1 overflow-hidden bg-linear-to-br from-chat-background to-chat-background-end">
          {selectedBot && selectedRoom ? (
            <ChatPane
              key={selectedBot.id}
              bot={selectedBot}
              chatRoom={selectedRoom}
              onChatRoomChange={handleChatRoomChange}
            />
          ) : (
            <EmptyState
              title="봇을 선택하거나 새로 만들어보세요"
              description="왼쪽 목록에서 봇을 클릭하면 대화가 시작됩니다."
            />
          )}
        </div>
      </main>

      {formOpen && (
        <BotFormModal
          initialBot={editingBot}
          onSubmit={handleSubmitBotForm}
          onCancel={() => {
            setFormOpen(false);
            setEditingBot(null);
          }}
        />
      )}

      <ConfirmDialog
        open={botToDelete !== null}
        title="봇을 삭제할까요?"
        description={`"${botToDelete?.name ?? ""}"과의 대화 기록도 함께 삭제됩니다.`}
        confirmLabel="삭제"
        onConfirm={handleConfirmDelete}
        onCancel={() => setBotToDelete(null)}
      />
    </div>
  );
}
