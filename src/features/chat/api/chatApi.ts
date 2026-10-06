import { apiRequest } from "@/shared/api/client";

export type ChatSummaryResponse = {
  chatId: string;
  type: string;
  title: string;
  image: string | null;
  lastMessage: {
    text: string;
    sentAt: string;
    senderId: string;
  } | null;
  unreadCount: number;
  lastMessageAt: string | null;
};

export type MessageResponse = {
  id: string;
  senderId: string;
  contentType: string;
  body: string;
  sentAt: string;
};

export type Page<T> = {
  content: T[];
  pageable: any;
  last: boolean;
  totalElements: number;
  totalPages: number;
  first: boolean;
  size: number;
  number: number;
  sort: any;
  numberOfElements: number;
  empty: boolean;
};

export function listChats(page = 0, size = 20) {
  return apiRequest<Page<ChatSummaryResponse>>(`/api/v1/chats?page=${page}&size=${size}`);
}

export function createDirectChat(contactUserId: string) {
  return apiRequest<ChatSummaryResponse>("/api/v1/chats/direct", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ contactUserId }),
  });
}

export function getMessages(chatId: string, page = 0, size = 30) {
  return apiRequest<Page<MessageResponse>>(`/api/v1/chats/${chatId}/messages?page=${page}&size=${size}`);
}
