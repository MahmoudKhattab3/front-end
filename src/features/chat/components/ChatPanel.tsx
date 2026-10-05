import { FormEvent, useState } from "react";
import { Icon } from "@/shared/ui/Icon";
import { IconButton } from "@/shared/ui/IconButton";
import type { Chat, OutgoingMessage } from "../types/chat";
import { Avatar } from "./Avatar";

type ChatPanelProps = {
  chat: Chat;
  messages: OutgoingMessage[];
  onSendMessage: (text: string) => void;
};

export function ChatPanel({
  chat,
  messages,
  onSendMessage,
}: ChatPanelProps) {
  const [draft, setDraft] = useState("");

  function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!draft.trim()) return;
    onSendMessage(draft);
    setDraft("");
  }

  return (
    <section className="flex min-w-0 flex-1 flex-col bg-white">
      <header className="flex h-[82px] shrink-0 items-center justify-between border-b border-[#e8edec] px-4 md:px-6">
        <div className="flex min-w-0 items-center gap-3">
          <Avatar chat={chat} size="sm" />
          <div className="min-w-0">
            <h2 className="truncate text-[14px] font-bold text-[#173d37]">{chat.name}</h2>
            <p className="mt-0.5 text-[11px] font-medium text-[#1b9a7e]">
              {chat.online ? "Online now" : chat.group ? "8 members" : "Last seen recently"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-0.5">
          <IconButton icon="phone" label="Start voice call" />
          <IconButton icon="video" label="Start video call" />
          <IconButton icon="info" label="Conversation info" />
        </div>
      </header>

      <div className="conversation-bg min-h-0 flex-1 overflow-y-auto px-4 py-6 md:px-8 lg:px-12">
        <div className="mx-auto flex min-h-full max-w-[760px] flex-col justify-end">
          <div className="mb-7 flex items-center gap-3 text-[10px] font-bold uppercase tracking-[0.14em] text-[#9aa6a3]">
            <span className="h-px flex-1 bg-[#e2e9e7]" />
            Today
            <span className="h-px flex-1 bg-[#e2e9e7]" />
          </div>
          <IncomingMessage chat={chat} text="Hey! Are we still on for coffee tomorrow morning?" time="9:36 AM" />
          <OutgoingBubble text="Absolutely. How about 10 at that new place on Willow Street?" time="9:39 AM" />
          <IncomingMessage chat={chat} text="That sounds perfect! I've been meaning to try it." time="9:42 AM" />
          {messages.map((message) => (
            <OutgoingBubble key={message.id} text={message.text} time={message.sentAt} animated />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="shrink-0 border-t border-[#e8edec] bg-white px-4 py-3 md:px-6 md:py-4">
        <div className="mx-auto flex max-w-[820px] items-center gap-1 rounded-[17px] border border-[#dfe7e5] bg-[#f8faf9] p-1.5 pl-2 shadow-[0_4px_18px_rgba(27,61,55,0.04)] focus-within:border-[#91bdb3] focus-within:bg-white">
          <IconButton icon="add" label="Add attachment" />
          <input
            value={draft}
            onChange={(event) => setDraft(event.target.value)}
            className="min-w-0 flex-1 bg-transparent px-2 text-[13px] text-[#243f3a] outline-none placeholder:text-[#9ba5a3]"
            placeholder={`Message ${chat.name.split(" ")[0]}`}
          />
          <IconButton icon="emoji" label="Add emoji" />
          {draft.trim() ? (
            <IconButton type="submit" icon="send" label="Send message" variant="primary" />
          ) : (
            <IconButton icon="mic" label="Record voice message" />
          )}
        </div>
      </form>
    </section>
  );
}

function IncomingMessage({ chat, text, time }: { chat: Chat; text: string; time: string }) {
  return (
    <div className="mb-5 flex items-end gap-2.5">
      <Avatar chat={chat} size="sm" />
      <div>
        <div className="max-w-[560px] rounded-[18px] rounded-bl-[5px] border border-[#e4eae8] bg-white px-4 py-3 text-[13px] leading-6 text-[#38504b] shadow-[0_4px_16px_rgba(25,62,55,0.05)]">{text}</div>
        <span className="ml-1 mt-1.5 block text-[10px] font-medium text-[#9aa5a2]">{time}</span>
      </div>
    </div>
  );
}

function OutgoingBubble({ text, time, animated = false }: { text: string; time: string; animated?: boolean }) {
  return (
    <div className={`${animated ? "message-in " : ""}mb-5 flex justify-end`}>
      <div>
        <div className="max-w-[560px] rounded-[18px] rounded-br-[5px] bg-[#176b5b] px-4 py-3 text-[13px] leading-6 text-white shadow-[0_5px_16px_rgba(23,107,91,0.16)]">{text}</div>
        <span className="mr-1 mt-1.5 flex items-center justify-end gap-1 text-[10px] font-medium text-[#78a89e]">
          {time} <Icon name="check" size={14} />
        </span>
      </div>
    </div>
  );
}
