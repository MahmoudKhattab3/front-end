import { Icon, type IconName } from "./Icon";

type IconButtonProps = {
  icon: IconName;
  label: string;
  onClick?: () => void;
  type?: "button" | "submit";
  variant?: "ghost" | "primary";
};

export function IconButton({
  icon,
  label,
  onClick,
  type = "button",
  variant = "ghost",
}: IconButtonProps) {
  const styles =
    variant === "primary"
      ? "bg-[#176b5b] text-white hover:bg-[#12584c]"
      : "text-[#6c7976] hover:bg-[#edf3f1] hover:text-[#173d37]";

  return (
    <button
      type={type}
      onClick={onClick}
      aria-label={label}
      className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl transition ${styles}`}
    >
      <Icon name={icon} />
    </button>
  );
}
