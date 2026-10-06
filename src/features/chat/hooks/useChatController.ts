import { useEffect, useMemo, useState } from "react";
import type { Chat, OutgoingMessage } from "../types/chat";
import { listChats, getMessages, createDirectChat } from "../api/chatApi";

export function useChatController(userId: string | null) {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<OutgoingMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Reset state whenever the logged-in user changes (including logout)
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
    setLoading(true);

    if (!userId) {
      setLoading(false);
      return;
    }

    async function fetchChats() {
      try {
        const response = await listChats(0, 50);
        const fetchedChats: Chat[] = response.content.map(c => ({
          id: c.chatId,
          name: c.title,
          message: c.lastMessage?.text || "No messages yet",
          time: c.lastMessageAt ? new Date(c.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "",
          avatar: c.image,
          initials: c.title.substring(0, 2).toUpperCase(),
          unread: c.unreadCount,
          group: c.type?.toLowerCase() === "group",
        }));
        setChats(fetchedChats);
        if (fetchedChats.length > 0) {
          setActiveChatId(fetchedChats[0].id);
        }
      } catch (err) {
        console.error("Failed to fetch chats", err);
      } finally {
        setLoading(false);
      }
    }
    fetchChats();
  }, [userId]);

  useEffect(() => {
    if (!activeChatId) return;

    async function fetchMessages() {
      try {
        const response = await getMessages(activeChatId!, 0, 50);
        const fetchedMessages: OutgoingMessage[] = response.content.map(m => ({
          id: m.id,
          chatId: activeChatId!, // the backend response does not include chatId in MessageResponse, so we use activeChatId
          text: m.body,
          sentAt: new Date(m.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }));
        // Note: we assume all messages are outgoing for now, or adapt later if we know the user ID
        setMessages(fetchedMessages.reverse()); // Reverse to show oldest first if API returns newest first (DESC)
      } catch (err) {
        console.error("Failed to fetch messages", err);
      }
    }
    fetchMessages();
  }, [activeChatId]);

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const normalizedQuery = query.trim().toLowerCase();

  const filteredChats = useMemo(
    () =>
      chats.filter((chat) =>
        `${chat.name} ${chat.message}`.toLowerCase().includes(normalizedQuery),
      ),
    [chats, normalizedQuery],
  );

  function selectChat(id: string) {
    setActiveChatId(id);
  }

  function sendMessage(text: string) {
    const trimmedText = text.trim();
    if (!trimmedText || !activeChatId) return;

    // Optimistically add message. We don't have a sendMessage endpoint yet.
    setMessages((current) => [
      ...current,
      {
        id: crypto.randomUUID(),
        chatId: activeChatId,
        text: trimmedText,
        sentAt: "Just now",
      },
    ]);
  }

  async function startNewChat(identifier: string) {
    if (!identifier?.trim()) return;

    const { searchContact, addContact } = await import("../../contacts/api/contactApi");
    const user = await searchContact(identifier.trim());
    
    if (!user) {
      throw new Error("User not found. Check the email or phone number.");
    }

    if (!user.alreadyContact) {
      try {
        await addContact(identifier.trim(), user.name);
      } catch (e) {
        console.warn("Could not add contact, perhaps already added", e);
      }
    }

    const chatResp = await createDirectChat(user.id);
    
    const newChat: Chat = {
      id: chatResp.chatId,
      name: chatResp.title,
      message: chatResp.lastMessage?.text || "No messages yet",
      time: chatResp.lastMessageAt ? new Date(chatResp.lastMessageAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : "",
      avatar: chatResp.image,
      initials: chatResp.title.substring(0, 2).toUpperCase(),
      unread: chatResp.unreadCount,
      group: chatResp.type?.toLowerCase() === "group",
    };

    setChats(prev => {
      const exists = prev.find(c => c.id === newChat.id);
      if (exists) return prev;
      return [newChat, ...prev];
    });
    setActiveChatId(newChat.id);
  }

  return {
    activeChat, // note: might be null if no chats exist
    activeMessages: messages, // we only fetch messages for active chat, so all messages are active
    filteredChats,
    query,
    selectChat,
    sendMessage,
    setQuery,
    startNewChat,
    loading,
  };
}
