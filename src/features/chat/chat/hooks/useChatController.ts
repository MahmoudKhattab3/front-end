import { useMemo, useState } from "react";
import { chats } from "../data/mockChats";
import type { OutgoingMessage } from "../types/chat";

export function useChatController() {
  const [activeChatId, setActiveChatId] = useState(chats[0].id);
  const [query, setQuery] = useState("");
  const [messages, setMessages] = useState<OutgoingMessage[]>([]);

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? chats[0];
  const normalizedQuery = query.trim().toLowerCase();

  const filteredChats = useMemo(
    () =>
      chats.filter((chat) =>
        `${chat.name} ${chat.message}`.toLowerCase().includes(normalizedQuery),
      ),
    [normalizedQuery],
  );

  const activeMessages = useMemo(
    () => messages.filter((message) => message.chatId === activeChat.id),
    [activeChat.id, messages],
  );

  function selectChat(id: number) {
    setActiveChatId(id);
  }

  function sendMessage(text: string) {
    const trimmedText = text.trim();
    if (!trimmedText) return;

    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        chatId: activeChat.id,
        text: trimmedText,
        sentAt: "Just now",
      },
    ]);
  }

  return {
    activeChat,
    activeMessages,
    filteredChats,
    query,
    selectChat,
    sendMessage,
    setQuery,
  };
}
