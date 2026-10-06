import { useState } from "react";
import { Icon } from "@/shared/ui/Icon";
import type { Chat } from "../types/chat";
import { Avatar } from "./Avatar";

type ConversationListProps = {
  chats: Chat[];
  activeChatId: string;
  query: string;
  onQueryChange: (query: string) => void;
  onSelectChat: (id: string) => void;
  onNewChat?: (identifier: string) => Promise<void>;
};

export function ConversationList({
  chats,
  activeChatId,
  query,
  onQueryChange,
  onSelectChat,
  onNewChat,
}: ConversationListProps) {
  const [showNewChatInput, setShowNewChatInput] = useState(false);
  const [newChatId, setNewChatId] = useState("");
  const [newChatLoading, setNewChatLoading] = useState(false);
  const [newChatError, setNewChatError] = useState("");

  const handleNewChatSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newChatId.trim() || !onNewChat) return;
    setNewChatLoading(true);
    setNewChatError("");
    try {
      await onNewChat(newChatId.trim());
      setNewChatId("");
      setShowNewChatInput(false);
    } catch (err: any) {
      setNewChatError(err?.message || "Something went wrong");
    } finally {
      setNewChatLoading(false);
    }
  };

  return (
    <section className="flex w-[350px] shrink-0 flex-col border-r border-[#e6ecea] bg-[#fbfcfc] xl:w-[380px]">
      <header className="px-5 pb-4 pt-6 md:px-6">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.18em] text-[#1b8a74]">Your messages</p>
            <h1 className="text-[27px] font-bold tracking-[-0.04em] text-[#153a34]">Conversations</h1>
          </div>
          <button 
            onClick={() => setShowNewChatInput(!showNewChatInput)} 
            aria-label="New conversation" 
            className="grid h-11 w-11 place-items-center rounded-[14px] bg-[#176b5b] text-white shadow-[0_8px_18px_rgba(23,107,91,0.18)] transition hover:-translate-y-0.5 hover:bg-[#12584c]"
          >
            <Icon name={showNewChatInput ? "close" : "add"} size={21} />
          </button>
        </div>
        <label className="flex h-12 items-center gap-3 rounded-[14px] border border-[#e0e8e5] bg-white px-4 text-[#8b9794] shadow-[0_3px_12px_rgba(31,64,58,0.03)] focus-within:border-[#87bcaf]">
          <Icon name="search" size={19} />
          <input
            value={query}
            onChange={(event) => onQueryChange(event.target.value)}
            className="min-w-0 flex-1 bg-transparent text-[14px] text-[#183a35] outline-none placeholder:text-[#94a09d]"
            placeholder="Search conversations"
          />
        </label>
      </header>

      <div className="flex items-center gap-2 px-5 pb-3 md:px-6">
        <button className="rounded-full bg-[#dff2ed] px-4 py-2 text-xs font-bold text-[#176b5b]">All</button>
        <button className="rounded-full px-4 py-2 text-xs font-semibold text-[#76827f] hover:bg-[#eff3f2]">Unread</button>
        <button className="rounded-full px-4 py-2 text-xs font-semibold text-[#76827f] hover:bg-[#eff3f2]">Groups</button>
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-4">
        {showNewChatInput && (
          <form onSubmit={handleNewChatSubmit} className="mb-4 px-2">
            <p className="mb-2 text-xs font-bold text-[#176b5b]">Start new conversation</p>
            <div className="flex gap-2">
              <input
                autoFocus
                disabled={newChatLoading}
                value={newChatId}
                onChange={(e) => setNewChatId(e.target.value)}
                placeholder="Phone number or email"
                className="flex-1 rounded-xl border border-[#e0e8e5] bg-white px-3 py-2 text-sm text-[#183a35] outline-none focus:border-[#87bcaf] disabled:opacity-50"
              />
              <button 
                type="submit"
                disabled={newChatLoading || !newChatId.trim()}
                className="rounded-xl bg-[#176b5b] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#12584c] disabled:opacity-50"
              >
                {newChatLoading ? "..." : "Start"}
              </button>
            </div>
            {newChatError && (
              <p className="mt-2 text-xs font-medium text-red-600">{newChatError}</p>
            )}
          </form>
        )}

        {chats.map((chat) => (
          <button
            key={chat.id}
            onClick={() => onSelectChat(chat.id)}
            className={`mb-1 flex w-full items-center gap-3 rounded-[18px] p-3 text-left transition ${
              activeChatId === chat.id ? "bg-[#eaf4f1]" : "hover:bg-[#f1f5f4]"
            }`}
          >
            <Avatar chat={chat} />
            <div className="min-w-0 flex-1">
              <div className="mb-1 flex items-center justify-between gap-2">
                <span className="truncate text-[14px] font-bold text-[#173d37]">{chat.name}</span>
                <span className={`shrink-0 text-[10px] font-semibold ${chat.unread ? "text-[#16816c]" : "text-[#9aa5a2]"}`}>{chat.time}</span>
              </div>
              <div className="flex items-center justify-between gap-3">
                <p className={`truncate text-[12px] ${chat.unread ? "font-semibold text-[#4f625e]" : "text-[#8a9693]"}`}>
                  {chat.id === "3" && <Icon name="camera" size={13} className="mr-1.5 inline-block" />}
                  {chat.message}
                </p>
                {chat.unread ? (
                  <span className="grid h-5 min-w-5 place-items-center rounded-full bg-[#16816c] px-1 text-[10px] font-bold text-white">{chat.unread}</span>
                ) : chat.pinned ? (
                  <Icon name="pin" size={13} className="text-[#8b9995]" />
                ) : null}
              </div>
            </div>
          </button>
        ))}
        {chats.length === 0 && !showNewChatInput && <p className="px-5 py-12 text-center text-sm text-[#8a9693]">No conversations found.</p>}
      </div>
    </section>
  );
}
