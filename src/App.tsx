import { ChatPanel, ContactDetails, ConversationList } from "@/features/chat";
import { useChatController } from "@/features/chat/hooks/useChatController";
import { AuthPage, useAuthController } from "@/features/auth";
import { AppSidebar } from "@/layouts/AppSidebar";

export default function App() {
  const auth = useAuthController();
  const chat = useChatController(auth.user?.id ?? null);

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
          activeChatId={chat.activeChat?.id ?? ""}
          query={chat.query}
          onQueryChange={chat.setQuery}
          onSelectChat={chat.selectChat}
          onNewChat={chat.startNewChat}
        />
        {chat.activeChat ? (
          <>
            <ChatPanel
              chat={chat.activeChat}
              messages={chat.activeMessages}
              onSendMessage={chat.sendMessage}
            />
            <ContactDetails chat={chat.activeChat} />
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center bg-[#fbfcfc] text-[#8a9693]">
            Select a conversation to start messaging
          </div>
        )}
      </div>
    </main>
  );
}
