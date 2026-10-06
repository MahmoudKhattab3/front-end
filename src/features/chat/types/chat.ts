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
  group?: boolean;
  pinned?: boolean;
};

export type OutgoingMessage = {
  id: string;
  chatId: string;
  text: string;
  sentAt: string;
};
