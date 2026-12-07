import { FormEvent, useEffect, useRef, useState } from "react";
import { Icon } from "@/shared/ui/Icon";
import { IconButton } from "@/shared/ui/IconButton";
import type { Chat, OutgoingMessage } from "../types/chat";
import { Avatar } from "./Avatar";

type ChatPanelProps = {
  chat: Chat;
  messages: OutgoingMessage[];
  currentUserId: string;
  connection: "connecting" | "connected" | "disconnected";
  typing: boolean;
  error: string | null;
  onClearError: () => void;
  onSendMessage: (text: string) => void;
  onTyping: (typing: boolean) => void;
};

export function ChatPanel({ chat, messages, currentUserId, connection, typing, error, onClearError, onSendMessage, onTyping }: ChatPanelProps) {
  const [draft, setDraft] = useState("");
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => { scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" }); }, [messages, typing]);

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft("");
    onTyping(false);
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-white">
      <header className="flex h-[82px] shrink-0 items-center justify-between border-b border-[#e8edec] px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar chat={chat} size="sm" />
          <div className="min-w-0">
            <h2 className="truncate text-[14px] font-bold text-[#173d37]">{chat.name}</h2>
            <p title={"Chat connection: " + connection} className={"mt-0.5 text-[11px] font-medium " + (chat.online || typing ? "text-[#1b9a7e]" : "text-[#8a9693]")}>
              {typing ? "Typing…" : chat.online ? "Online" : chat.lastSeenAt ? formatLastSeen(chat.lastSeenAt) : "Offline"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton icon="phone" label="Start voice call" />
          <IconButton icon="video" label="Start video call" />
          <IconButton icon="info" label="Conversation info" />
        </div>
      </header>

      {error && <div role="status" className="flex items-center justify-between border-b border-amber-200 bg-amber-50 px-5 py-2 text-xs text-amber-900"><span>{error}</span><button onClick={onClearError} aria-label="Dismiss message" className="ml-3 font-bold">×</button></div>}

      <div ref={scrollRef} className="conversation-bg min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 lg:px-12">
        <div className="mx-auto flex min-h-full max-w-[760px] flex-col justify-end">
          {messages.length === 0 && <p className="my-auto text-center text-xs text-[#8a9693]">No messages yet. Send a message to start the conversation.</p>}
          {messages.map((message) => message.senderId === currentUserId ? (
            <OutgoingBubble key={message.id} message={message} />
          ) : (
            <IncomingMessage key={message.id} chat={chat} message={message} />
          ))}
          {typing && <div className="mb-4 flex items-center gap-2 text-xs text-[#71817c]"><Avatar chat={chat} size="sm" /><span>{chat.name} is typing…</span></div>}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 border-t border-[#e8edec] bg-white px-4 py-3 md:px-6 md:py-4">
        <div className="mx-auto flex max-w-[820px] items-center gap-1 rounded-[17px] border border-[#dfe7e5] bg-[#f8faf9] p-1.5 pl-2 shadow-[0_4px_18px_rgba(27,61,55,0.04)] focus-within:border-[#91bdb3] focus-within:bg-white">
          <IconButton icon="add" label="Add attachment" />
          <input value={draft} onChange={(event) => { setDraft(event.target.value); onTyping(Boolean(event.target.value.trim())); }} className="min-w-0 flex-1 bg-transparent px-2 text-[13px] text-[#243f3a] outline-none placeholder:text-[#9ba5a3]" placeholder={`Message ${chat.name.split(" ")[0]}`} />
          <IconButton icon="emoji" label="Add emoji" />
          {draft.trim() ? <IconButton type="submit" icon="send" label="Send message" variant="primary" /> : <IconButton icon="mic" label="Record voice message" />}
        </div>
      </form>
    </section>
  );
}

function formatTime(value: string) {
  if (value === "Sending…") return value;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? value : date.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
}

function formatLastSeen(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Offline";
  return "Last seen " + date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

function IncomingMessage({ chat, message }: { chat: Chat; message: OutgoingMessage }) {
  return <div className="mb-5 flex items-end gap-2.5"><Avatar chat={chat} size="sm" /><div><div className="max-w-[560px] whitespace-pre-wrap break-words rounded-[18px] rounded-bl-[5px] border border-[#e4eae8] bg-white px-4 py-3 text-[13px] leading-6 text-[#38504b] shadow-[0_4px_16px_rgba(25,62,55,0.05)]">{message.text}</div><span className="ml-1 mt-1.5 block text-[10px] font-medium text-[#9aa5a2]">{formatTime(message.sentAt)}</span></div></div>;
}

function OutgoingBubble({ message }: { message: OutgoingMessage }) {
  const statusLabel = message.status === "sending" ? "Sending" : message.status === "failed" ? "Not sent"
    : message.status === "read" ? "Read" : message.status === "delivered" ? "Delivered" : "Sent";
  const checkColor = message.status === "read" ? "text-[#53bdeb]" : "text-[#78a89e]";
  const showCheck = message.status !== "sending" && message.status !== "failed";
  return <div className="message-in mb-5 flex justify-end"><div><div className="max-w-[560px] whitespace-pre-wrap break-words rounded-[18px] rounded-br-[5px] bg-[#176b5b] px-4 py-3 text-[13px] leading-6 text-white shadow-[0_5px_16px_rgba(23,107,91,0.16)]">{message.text}</div><span title={statusLabel} aria-label={statusLabel} className={"mr-1 mt-1.5 flex items-center justify-end gap-1 text-[10px] font-medium " + checkColor}>{formatTime(message.sentAt)}{showCheck && <Icon name={message.status === "delivered" || message.status === "read" ? "check" : "checkSingle"} size={14} />}</span></div></div>;
}
