import { Icon, type IconName } from "@/shared/ui/Icon";
import { IconButton } from "@/shared/ui/IconButton";
import type { Chat } from "../types/chat";
import { Avatar } from "./Avatar";

type ContactDetailsProps = {
  chat: Chat;
};

const contactActions: Array<{ icon: IconName; label: string }> = [
  { icon: "chat", label: "Message" },
  { icon: "phone", label: "Audio" },
  { icon: "video", label: "Video" },
];

export function ContactDetails({ chat }: ContactDetailsProps) {
  return (
    <aside className="hidden w-[285px] shrink-0 flex-col border-l border-[#e7eceb] bg-[#fbfcfc] xl:flex">
      <div className="flex h-[82px] items-center justify-between border-b border-[#e7eceb] px-6">
        <h2 className="text-[14px] font-bold text-[#173d37]">Contact details</h2>
        <IconButton icon="dots" label="More contact options" />
      </div>
      <div className="flex flex-col items-center px-6 pb-6 pt-7 text-center">
        <Avatar chat={chat} size="lg" />
        <h3 className="mt-4 text-[17px] font-bold tracking-[-0.02em] text-[#173d37]">{chat.name}</h3>
        <p className="mt-1 text-[11px] font-medium text-[#8a9693]">{chat.group ? "Creative workspace" : "Product designer · Brooklyn"}</p>
        <div className="mt-6 flex gap-3">
          {contactActions.map((action) => (
            <button key={action.label} className="flex w-[62px] flex-col items-center gap-2 text-[10px] font-semibold text-[#657570]">
              <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-[#eaf3f0] text-[#176b5b] transition hover:bg-[#dcece7]">
                <Icon name={action.icon} size={18} />
              </span>
              {action.label}
            </button>
          ))}
        </div>
      </div>
      <div className="mx-5 border-t border-[#e5ebe9] py-5">
        <button className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-[#f0f4f3]">
          <span className="flex items-center gap-3 text-xs font-bold text-[#435752]"><Icon name="file" size={18} /> Shared media</span>
          <span className="text-[11px] font-semibold text-[#8a9693]">36</span>
        </button>
        <button className="flex w-full items-center justify-between rounded-xl px-2 py-3 text-left hover:bg-[#f0f4f3]">
          <span className="flex items-center gap-3 text-xs font-bold text-[#435752]"><Icon name="bell" size={18} /> Notifications</span>
          <span className="relative h-5 w-9 rounded-full bg-[#1b8a74]"><span className="absolute right-0.5 top-0.5 h-4 w-4 rounded-full bg-white" /></span>
        </button>
      </div>
      <div className="mx-7 mb-7 mt-auto rounded-[17px] bg-[#e9f3f0] p-4 text-left">
        <p className="text-[11px] font-bold text-[#1e5b50]">Privacy comes first</p>
        <p className="mt-1.5 text-[10px] leading-4 text-[#68817b]">Your personal messages are protected with end-to-end encryption.</p>
      </div>
    </aside>
  );
}
