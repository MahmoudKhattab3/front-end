export type Chat = {
  id: number;
  name: string;
  message: string;
  time: string;
  avatar?: string;
  initials?: string;
  avatarColor?: string;
  unread?: number;
  online?: boolean;
  group?: boolean;
  pinned?: boolean;
};

export type OutgoingMessage = {
  id: string;
  chatId: number;
  text: string;
  sentAt: string;
};
