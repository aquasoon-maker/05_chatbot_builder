import { generateId } from "@/lib/id";
import { MAX_MESSAGES_PER_ROOM } from "@/lib/constants";
import { TEMPLATE_BOTS } from "@/lib/templateBots";
import type { Bot, ChatRoom, Message } from "@/types/chat";

export const STORAGE_KEYS = {
  BOTS: "chatbot_builder:bots",
  CHAT_ROOMS: "chatbot_builder:chat_rooms",
  TEMPLATES_SEEDED: "chatbot_builder:templates_seeded",
} as const;

function isBrowser(): boolean {
  return typeof window !== "undefined";
}

function readList<T>(key: string): T[] {
  if (!isBrowser()) return [];
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as T[]) : [];
  } catch (error) {
    console.warn(`[storage] ${key} 읽기 실패:`, error);
    return [];
  }
}

function writeList<T>(key: string, value: T[]): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.warn(`[storage] ${key} 저장 실패:`, error);
  }
}

// ---- Bots ----

export function getBots(): Bot[] {
  return readList<Bot>(STORAGE_KEYS.BOTS);
}

export function getBot(id: string): Bot | undefined {
  return getBots().find((bot) => bot.id === id);
}

export function createBot(input: {
  name: string;
  persona: string;
  referenceKnowledge: string;
}): Bot {
  const bot: Bot = {
    id: generateId(),
    name: input.name,
    persona: input.persona,
    referenceKnowledge: input.referenceKnowledge,
    createdAt: new Date().toISOString(),
  };
  writeList(STORAGE_KEYS.BOTS, [...getBots(), bot]);
  return bot;
}

export function updateBot(
  id: string,
  patch: Partial<Pick<Bot, "name" | "persona" | "referenceKnowledge">>,
): Bot | null {
  const bots = getBots();
  const index = bots.findIndex((bot) => bot.id === id);
  if (index === -1) return null;

  const updated: Bot = { ...bots[index], ...patch };
  bots[index] = updated;
  writeList(STORAGE_KEYS.BOTS, bots);
  return updated;
}

// 앱 최초 실행 시 한 번만 기본 템플릿 봇 4종을 추가한다. 플래그 저장 이후에는
// 다시 추가하지 않으므로, 사용자가 템플릿 봇을 수정하거나 삭제해도 되살아나지 않는다.
export function ensureTemplateBotsSeeded(): void {
  if (!isBrowser()) return;
  if (window.localStorage.getItem(STORAGE_KEYS.TEMPLATES_SEEDED)) return;

  const existingIds = new Set(getBots().map((bot) => bot.id));
  const newBots: Bot[] = TEMPLATE_BOTS.filter((template) => !existingIds.has(template.id)).map(
    (template) => ({
      ...template,
      createdAt: new Date().toISOString(),
    }),
  );

  if (newBots.length > 0) {
    writeList(STORAGE_KEYS.BOTS, [...getBots(), ...newBots]);
  }
  window.localStorage.setItem(STORAGE_KEYS.TEMPLATES_SEEDED, "1");
}

export function deleteBot(id: string): void {
  writeList(
    STORAGE_KEYS.BOTS,
    getBots().filter((bot) => bot.id !== id),
  );
  // 고아 채팅방이 남지 않도록 연결된 방도 함께 삭제.
  writeList(
    STORAGE_KEYS.CHAT_ROOMS,
    getChatRooms().filter((room) => room.botId !== id),
  );
}

// ---- Chat rooms ----

export function getChatRooms(): ChatRoom[] {
  return readList<ChatRoom>(STORAGE_KEYS.CHAT_ROOMS);
}

export function getChatRoomByBotId(botId: string): ChatRoom | undefined {
  return getChatRooms().find((room) => room.botId === botId);
}

export function getOrCreateChatRoomForBot(botId: string): ChatRoom {
  const existing = getChatRoomByBotId(botId);
  if (existing) return existing;

  const room: ChatRoom = {
    id: generateId(),
    botId,
    messages: [],
    updatedAt: new Date().toISOString(),
  };
  writeList(STORAGE_KEYS.CHAT_ROOMS, [...getChatRooms(), room]);
  return room;
}

export function appendMessage(chatRoomId: string, message: Message): ChatRoom {
  const rooms = getChatRooms();
  const index = rooms.findIndex((room) => room.id === chatRoomId);
  if (index === -1) {
    throw new Error(`채팅방을 찾을 수 없습니다: ${chatRoomId}`);
  }

  const room = rooms[index];
  let messages = [...room.messages, message];
  if (messages.length > MAX_MESSAGES_PER_ROOM) {
    messages = messages.slice(messages.length - MAX_MESSAGES_PER_ROOM);
  }

  const updated: ChatRoom = { ...room, messages, updatedAt: new Date().toISOString() };
  rooms[index] = updated;
  writeList(STORAGE_KEYS.CHAT_ROOMS, rooms);
  return updated;
}

export function resetChatRoom(chatRoomId: string): ChatRoom {
  const rooms = getChatRooms();
  const index = rooms.findIndex((room) => room.id === chatRoomId);
  if (index === -1) {
    throw new Error(`채팅방을 찾을 수 없습니다: ${chatRoomId}`);
  }

  const updated: ChatRoom = { ...rooms[index], messages: [], updatedAt: new Date().toISOString() };
  rooms[index] = updated;
  writeList(STORAGE_KEYS.CHAT_ROOMS, rooms);
  return updated;
}
