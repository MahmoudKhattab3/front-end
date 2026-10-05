import type { Chat } from "../types/chat";

type AvatarProps = {
  chat: Chat;
  size?: "sm" | "md" | "lg";
};

const sizeClasses = {
  sm: "h-9 w-9",
  md: "h-12 w-12",
  lg: "h-[76px] w-[76px]",
};

export function Avatar({ chat, size = "md" }: AvatarProps) {
  return (
    <div className={`relative shrink-0 ${sizeClasses[size]}`}>
      {chat.avatar ? (
        <img
          src={chat.avatar}
          alt={`${chat.name}'s profile`}
          className="h-full w-full rounded-[15px] object-cover"
        />
      ) : (
        <div
          className="flex h-full w-full items-center justify-center rounded-[15px] font-bold text-[#27584f]"
          style={{ backgroundColor: chat.avatarColor }}
          aria-label={chat.name}
        >
          {chat.initials}
        </div>
      )}
      {chat.online && (
        <span
          className="absolute -bottom-0.5 -right-0.5 h-3.5 w-3.5 rounded-full border-[3px] border-white bg-[#1fb58d]"
          aria-label="Online"
        />
      )}
    </div>
  );
}
