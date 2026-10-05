import { ChatPanel, ContactDetails, ConversationList } from "@/features/chat";
import { useChatController } from "@/features/chat/hooks/useChatController";
import { AuthPage, useAuthController } from "@/features/auth";
import { AppSidebar } from "@/layouts/AppSidebar";

export default function App() {
  const chat = useChatController();
  const auth = useAuthController();

  if (!auth.user) {
    return <AuthPage onLogin={auth.login} onRegister={auth.register} />;
  }

  return (
    <main className="h-dvh min-w-[900px] overflow-hidden bg-white text-[#183a35]">
      <div className="flex h-full w-full">
        <AppSidebar
          profilePhoto={auth.user.profilePhoto}
          userName={auth.user.name}
          onLogout={auth.logout}
        />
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
