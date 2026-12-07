import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Chat, OutgoingMessage } from "../types/chat";
import { createDirectChat, getMessages, getPendingMessages, listChats, type MessageResponse } from "../api/chatApi";
import { connectChatSocket } from "@/shared/api/realtime";

type Ack = { ackType: "SERVER_ACK" | "DELIVERED_ACK" | "READ_ACK"; messageId?: string; messageIds?: string[]; clientMessageId?: string; chatId?: string; createdAt?: string };
type TypingEvent = { chatId: string; userId: string; typing: boolean };

function formatTime(value: string) {
  return new Date(value).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function mapMessage(message: MessageResponse, chatId: string): OutgoingMessage {
  return {
    id: message.id,
    chatId: message.chatId ?? chatId,
    senderId: message.senderId,
    text: message.body,
    sentAt: message.sentAt,
    status: message.status ?? "sent",
  };
}

export function useChatController(userId: string | null, accessToken: string | null) {
  const [activeChatId, setActiveChatId] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const [chats, setChats] = useState<Chat[]>([]);
  const [messages, setMessages] = useState<OutgoingMessage[]>([]);
  const [loading, setLoading] = useState(true);
  const [connection, setConnection] = useState<"connecting" | "connected" | "disconnected">("disconnected");
  const [typingUserId, setTypingUserId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const socketRef = useRef<ReturnType<typeof connectChatSocket> | null>(null);
  const activeChatRef = useRef<string | null>(null);
  const typingTimer = useRef<number>(0);
  const remoteTypingTimer = useRef<number>(0);
  const typingActive = useRef(false);

  useEffect(() => { activeChatRef.current = activeChatId; }, [activeChatId]);

  useEffect(() => {
    setChats([]);
    setMessages([]);
    setActiveChatId(null);
    setLoading(Boolean(userId));
    setError(null);
    if (!userId) { setLoading(false); return; }
    let cancelled = false;
    listChats(0, 50).then((response) => {
      if (cancelled) return;
      const fetched: Chat[] = response.content.map((chat) => ({
        id: chat.chatId, name: chat.title, message: chat.lastMessage?.text || "No messages yet",
        time: chat.lastMessageAt ? formatTime(chat.lastMessageAt) : "", avatar: chat.image,
        initials: chat.title.slice(0, 2).toUpperCase(), unread: chat.unreadCount,
        group: chat.type?.toLowerCase() === "group", online: chat.online, lastSeenAt: chat.lastSeenAt,
      }));
      setChats(fetched);
      setActiveChatId(fetched[0]?.id ?? null);
    }).catch((reason: unknown) => {
      if (!cancelled) setError(reason instanceof Error ? reason.message : "Could not load conversations.");
    }).finally(() => { if (!cancelled) setLoading(false); });
    return () => { cancelled = true; };
  }, [userId]);

  useEffect(() => {
    if (!userId) return;
    const timer = window.setInterval(() => {
      listChats(0, 50).then((response) => {
        const latestById = new Map(response.content.map((chat) => [chat.chatId, chat]));
        setChats((current) => current.map((chat) => {
          const latest = latestById.get(chat.id);
          return latest ? { ...chat, online: latest.online, lastSeenAt: latest.lastSeenAt } : chat;
        }));
      }).catch(() => { /* keep the last known presence until the next refresh */ });
    }, 15000);
    return () => window.clearInterval(timer);
  }, [userId]);

  useEffect(() => {
    if (!userId || !accessToken) return;
    const socket = connectChatSocket(accessToken, {
      onConnected: () => {
        setError(null);
        getPendingMessages(100).then((pending) => {
          if (pending.length) {
            const mapped = pending.map((message) => mapMessage(message, message.chatId));
            setMessages((current) => mergeMessages(current, mapped.filter((message) => message.chatId === activeChatRef.current)));
            setChats((current) => current.map((chat) => {
              const chatPending = mapped.filter((message) => message.chatId === chat.id);
              if (!chatPending.length) return chat;
              const latest = chatPending[chatPending.length - 1];
              return { ...chat, message: latest.text, time: formatTime(latest.sentAt), unread: activeChatRef.current === chat.id ? 0 : (chat.unread ?? 0) + chatPending.length };
            }));
            socket.send("/app/chat.ack.delivered", { messageIds: pending.map((message) => message.id) });
          }
        }).catch(() => { /* socket push and the next reconnect remain available */ });
      },
      onState: setConnection,
      onMessage: ({ destination, body }) => {
        let payload: any;
        try { payload = JSON.parse(body); } catch { return; }
        if (destination === "/user/queue/messages") {
          const incoming = mapMessage(payload as MessageResponse, payload.chatId);
          if (activeChatRef.current === incoming.chatId) setMessages((current) => mergeMessages(current, [incoming]));
          socket.send("/app/chat.ack.delivered", { messageIds: [incoming.id] });
          setChats((current) => current.map((chat) => chat.id === incoming.chatId ? {
            ...chat, message: incoming.text, time: incoming.sentAt,
            unread: activeChatRef.current === incoming.chatId ? 0 : (chat.unread ?? 0) + 1,
          } : chat));
          if (activeChatRef.current === incoming.chatId && incoming.senderId !== userId) {
            socket.send("/app/chat.ack.read", { chatId: incoming.chatId, upToMessageId: incoming.id });
          }
        } else if (destination === "/user/queue/acks") {
          const ack = payload as Ack;
          if (ack.ackType === "SERVER_ACK" && ack.clientMessageId) {
            setMessages((current) => current.map((message) => message.clientMessageId === ack.clientMessageId
              ? { ...message, id: ack.messageId ?? message.id, sentAt: ack.createdAt ?? new Date().toISOString(), status: "sent" } : message));
          } else if (ack.ackType === "DELIVERED_ACK" || ack.ackType === "READ_ACK") {
            const status = ack.ackType === "READ_ACK" ? "read" : "delivered";
            const messageIds = new Set(ack.messageIds ?? []);
            setMessages((current) => current.map((message) => messageIds.has(message.id)
              ? { ...message, status } : message));
          }
        } else if (destination === "/user/queue/errors") {
          setError(payload?.message || "Message could not be sent.");
          if (payload?.code === "RATE_LIMITED") {
            setMessages((current) => current.map((message) => message.status === "sending" ? { ...message, status: "failed" } : message));
          }
        } else if (destination === "/user/queue/typing") {
          const event = payload as TypingEvent;
          if (event.chatId === activeChatRef.current && event.userId !== userId) {
            setTypingUserId(event.typing ? event.userId : null);
            window.clearTimeout(remoteTypingTimer.current);
            if (event.typing) remoteTypingTimer.current = window.setTimeout(() => setTypingUserId(null), 3000);
          }
        }
      },
    });
    socketRef.current = socket;
    socket.subscribe("/user/queue/messages", () => {});
    socket.subscribe("/user/queue/acks", () => {});
    socket.subscribe("/user/queue/errors", () => {});
    socket.subscribe("/user/queue/typing", () => {});
    return () => { window.clearTimeout(typingTimer.current); window.clearTimeout(remoteTypingTimer.current); socket.close(); socketRef.current = null; };
  }, [userId, accessToken]);

  useEffect(() => {
    if (!activeChatId) { setMessages([]); return; }
    let cancelled = false;
    getMessages(activeChatId, 0, 50).then((page) => {
      if (cancelled) return;
      const ordered = [...page.content].reverse().map((message) => mapMessage(message, activeChatId));
      setMessages((current) => mergeMessages(ordered, current.filter((message) => message.chatId === activeChatId)));
      const lastIncoming = [...ordered].reverse().find((message) => message.senderId !== userId);
      if (lastIncoming && socketRef.current) {
        socketRef.current.send("/app/chat.ack.read", { chatId: activeChatId, upToMessageId: lastIncoming.id });
        setChats((current) => current.map((chat) => chat.id === activeChatId ? { ...chat, unread: 0 } : chat));
      }
    }).catch((reason: unknown) => { if (!cancelled) setError(reason instanceof Error ? reason.message : "Could not load messages."); });
    return () => { cancelled = true; };
  }, [activeChatId, userId]);

  const activeChat = chats.find((chat) => chat.id === activeChatId) ?? null;
  const filteredChats = useMemo(() => chats.filter((chat) => `${chat.name} ${chat.message}`.toLowerCase().includes(query.trim().toLowerCase())), [chats, query]);

  const sendMessage = useCallback((text: string) => {
    const content = text.trim();
    if (!content || !activeChatId || !userId) return;
    const clientMessageId = crypto.randomUUID();
    const sent = socketRef.current?.send("/app/chat.send", { clientMessageId, chatId: activeChatId, type: "TEXT", content });
    if (!sent) { setError("Reconnecting. Your message was not sent; please try again."); return; }
    const optimistic: OutgoingMessage = { id: `local-${clientMessageId}`, clientMessageId, chatId: activeChatId, senderId: userId, text: content, sentAt: "Sending…", status: "sending" };
    setMessages((current) => [...current, optimistic]);
    setChats((current) => current.map((chat) => chat.id === activeChatId ? { ...chat, message: content, time: "Now" } : chat));
    setError(null);
    sendTyping(false);
  }, [activeChatId, userId]);

  const sendTyping = useCallback((typing: boolean) => {
    if (!activeChatId) return;
    window.clearTimeout(typingTimer.current);
    if (typing) {
      if (!typingActive.current) socketRef.current?.send("/app/chat.typing", { chatId: activeChatId, typing: true });
      typingActive.current = true;
      typingTimer.current = window.setTimeout(() => {
        socketRef.current?.send("/app/chat.typing", { chatId: activeChatRef.current, typing: false });
        typingActive.current = false;
      }, 1800);
    } else if (typingActive.current) {
      socketRef.current?.send("/app/chat.typing", { chatId: activeChatId, typing: false });
      typingActive.current = false;
    }
  }, [activeChatId]);

  async function startNewChat(identifier: string) {
    const { searchContact, addContact } = await import("../../contacts/api/contactApi");
    const contact = await searchContact(identifier.trim());
    if (!contact) throw new Error("User not found. Check the email or phone number.");
    if (!contact.alreadyContact) await addContact(identifier.trim(), contact.name).catch(() => undefined);
    const summary = await createDirectChat(contact.id);
    const chat: Chat = { id: summary.chatId, name: summary.title, message: summary.lastMessage?.text || "No messages yet", time: summary.lastMessageAt ? formatTime(summary.lastMessageAt) : "", avatar: summary.image, initials: summary.title.slice(0, 2).toUpperCase(), unread: summary.unreadCount, group: summary.type?.toLowerCase() === "group", online: summary.online, lastSeenAt: summary.lastSeenAt };
    setChats((current) => [chat, ...current.filter((item) => item.id !== chat.id)]);
    setActiveChatId(chat.id);
  }

  return { activeChat, activeMessages: messages, filteredChats, query, selectChat: setActiveChatId, sendMessage, sendTyping, setQuery, startNewChat, loading, connection, typing: Boolean(typingUserId), error, clearError: () => setError(null) };
}

function mergeMessages(current: OutgoingMessage[], incoming: OutgoingMessage[]) {
  const byId = new Map(current.map((message) => [message.id, message]));
  for (const message of incoming) {
    const duplicate = [...byId.values()].find((item) => item.id === message.id || (item.clientMessageId && item.clientMessageId === message.clientMessageId));
    if (duplicate) byId.set(duplicate.id, { ...duplicate, ...message, status: duplicate.status === "sending" ? message.status : duplicate.status });
    else byId.set(message.id, message);
  }
  return [...byId.values()].sort((a, b) => {
    const aTime = a.status === "sending" ? Number.MAX_SAFE_INTEGER : Date.parse(a.sentAt);
    const bTime = b.status === "sending" ? Number.MAX_SAFE_INTEGER : Date.parse(b.sentAt);
    return aTime - bTime;
  });
}
