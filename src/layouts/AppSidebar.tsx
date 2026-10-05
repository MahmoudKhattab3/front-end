import { Icon, type IconName } from "@/shared/ui/Icon";

const navigation: Array<{ icon: IconName; label: string; active?: boolean }> = [
  { icon: "chat", label: "Chats", active: true },
  { icon: "users", label: "Contacts" },
  { icon: "phone", label: "Calls" },
  { icon: "archive", label: "Archived" },
];

type AppSidebarProps = {
  profilePhoto?: string;
  userName: string;
  onLogout: () => void;
};

export function AppSidebar({ profilePhoto, userName, onLogout }: AppSidebarProps) {
  return (
    <aside className="flex w-[76px] shrink-0 flex-col items-center border-r border-[#dfe7e5] bg-[#f3f7f6] py-4">
      <div className="mb-6 grid h-11 w-11 place-items-center rounded-[14px] bg-[#176b5b] text-white shadow-[0_8px_20px_rgba(23,107,91,0.2)]">
        <Icon name="chat" size={22} />
      </div>

      <nav className="flex flex-1 flex-col items-center gap-2" aria-label="Main navigation">
        {navigation.map((item) => (
          <button
            key={item.label}
            aria-label={item.label}
            title={item.label}
            className={`relative grid h-11 w-11 place-items-center rounded-[13px] transition ${
              item.active
                ? "bg-[#dcece8] text-[#176b5b]"
                : "text-[#71807c] hover:bg-[#e6eeec] hover:text-[#264942]"
            }`}
          >
            <Icon name={item.icon} size={20} />
            {item.active && <span className="absolute -left-[17px] h-6 w-[3px] rounded-r-full bg-[#176b5b]" />}
          </button>
        ))}
      </nav>

      <div className="flex flex-col items-center gap-3">
        <button
          aria-label="Settings"
          title="Settings"
          className="grid h-11 w-11 place-items-center rounded-[13px] text-[#71807c] transition hover:bg-[#e6eeec] hover:text-[#264942]"
        >
          <Icon name="settings" size={20} />
        </button>
        <button
          onClick={onLogout}
          aria-label="Log out"
          title="Log out"
          className="grid h-11 w-11 place-items-center rounded-[13px] text-[#71807c] transition hover:bg-[#f2e5e3] hover:text-[#9c4e45]"
        >
          <Icon name="logout" size={19} />
        </button>
        <button aria-label="Your profile" title="Your profile" className="relative">
          {profilePhoto ? (
            <img className="h-10 w-10 rounded-[13px] object-cover" src={profilePhoto} alt={userName} />
          ) : (
            <span className="grid h-10 w-10 place-items-center rounded-[13px] bg-[#dcece8] text-[12px] font-bold text-[#176b5b]">
              {userName.slice(0, 2).toUpperCase()}
            </span>
          )}
          <span className="absolute -bottom-0.5 -right-0.5 h-3 w-3 rounded-full border-2 border-[#f3f7f6] bg-[#20aa88]" />
        </button>
      </div>
    </aside>
  );
}
