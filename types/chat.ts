export interface Bot {
  id: string;
  name: string;
  persona: string;
  referenceKnowledge: string;
  createdAt: string;
}

export interface Message {
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface ChatRoom {
  id: string;
  botId: string;
  messages: Message[];
  updatedAt: string;
}
