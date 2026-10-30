import type { Theme } from "@/lib/theme";
import { Icon } from "@/lib/icons";
import { cn } from "@/lib/utils";

type ButtonStyle = Theme["button"]["style"];

export function themedButtonClass(style: ButtonStyle, className?: string) {
  return cn(
    "flex items-center justify-center gap-3 rounded-(--lt-radius) px-5 py-3.5 text-center font-medium transition active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--lt-accent)",
    style === "outline"
      ? "border-2 border-(--lt-button-bg) bg-transparent text-(--lt-fg) hover:bg-(--lt-button-bg)/10"
      : "bg-(--lt-button-bg) text-(--lt-button-fg) hover:brightness-105",
    style === "soft-shadow" && "shadow-[0_6px_20px_-6px_rgba(0,0,0,0.35)]",
    className,
  );
}

export function LinkButton({
  href,
  label,
  icon,
  style,
  highlighted = false,
}: {
  href: string;
  label: string;
  icon: string | null;
  style: ButtonStyle;
  highlighted?: boolean;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className={themedButtonClass(
        style,
        cn("relative w-full", highlighted && "py-5 text-lg ring-2 ring-(--lt-accent) ring-offset-2 ring-offset-transparent"),
      )}
    >
      {icon && <Icon name={icon} size={highlighted ? 22 : 20} className="absolute left-5" />}
      <span className="px-8">{label}</span>
    </a>
  );
}
