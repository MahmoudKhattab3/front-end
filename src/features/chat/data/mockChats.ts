import type { Chat } from "../types/chat";

export const avatarUrls = {
  maya: "https://images.unsplash.com/photo-1758600435036-0c958b8b9704?auto=format&fit=crop&w=160&h=160&q=85",
  noah: "https://images.unsplash.com/photo-1542458580-9d880e2a6bdd?auto=format&fit=crop&w=160&h=160&q=85",
  sofia: "https://images.unsplash.com/photo-1760552069335-07d43ca826f4?auto=format&fit=crop&w=160&h=160&q=85",
  ethan: "https://images.unsplash.com/photo-1614700308520-bd630ab82471?auto=format&fit=crop&w=160&h=160&q=85",
  olivia: "https://images.unsplash.com/photo-1632870209717-799d91072b60?auto=format&fit=crop&w=160&h=160&q=85",
} as const;

export const chats: Chat[] = [
  { id: "1", name: "Maya Chen", avatar: avatarUrls.maya, message: "That sounds perfect!", time: "9:42 AM", unread: 2, online: true, pinned: true },
  { id: "2", name: "Product team", initials: "PT", avatarColor: "#DAF3ED", message: "Alex: I shared the new screens", time: "9:18 AM", unread: 5, group: true, pinned: true },
  { id: "3", name: "Noah Williams", avatar: avatarUrls.noah, message: "Photo", time: "Yesterday", online: true },
  { id: "4", name: "Sofia Reyes", avatar: avatarUrls.sofia, message: "Can we catch up this week?", time: "Yesterday" },
  { id: "5", name: "Design friends", initials: "DF", avatarColor: "#FDE9CF", message: "Lena: See you all there", time: "Monday", group: true },
  { id: "6", name: "Ethan Brooks", avatar: avatarUrls.ethan, message: "Thanks for your help!", time: "Sunday" },
  { id: "7", name: "Olivia Martin", avatar: avatarUrls.olivia, message: "Voice message · 0:24", time: "Sunday" },
];
