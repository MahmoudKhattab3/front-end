import { ChatPanel, ContactDetails, ConversationList } from "@/features/chat";
import { useChatController } from "@/features/chat/hooks/useChatController";
import { AppSidebar } from "@/layouts/AppSidebar";

export default function App() {
  const chat = useChatController();

  return (
    <main className="h-dvh min-w-[900px] overflow-hidden bg-white text-[#183a35]">
      <div className="flex h-full w-full">
        <AppSidebar />
        <ConversationList
          chats={chat.filteredChats}
          activeChatId={chat.activeChat.id}
          query={chat.query}
          onQueryChange={chat.setQuery}
          onSelectChat={chat.selectChat}
        />
        <ChatPanel
          chat={chat.activeChat}
          messages={chat.activeMessages}
          onSendMessage={chat.sendMessage}
        />
        <ContactDetails chat={chat.activeChat} />
      </div>
    </main>
  );
}
