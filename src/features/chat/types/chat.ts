export type Chat = {
  id: string;
  name: string;
  message: string;
  time: string;
  avatar?: string | null;
  initials?: string;
  avatarColor?: string;
  unread?: number;
  online?: boolean;
  lastSeenAt?: string | null;
  group?: boolean;
  pinned?: boolean;
};

export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

export type OutgoingMessage = {
  id: string;
  clientMessageId?: string;
  chatId: string;
  senderId: string;
  text: string;
  sentAt: string;
  status: MessageStatus;
};
