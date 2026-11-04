import type { PublicPage } from "@/lib/data/public-page";
import type { Theme } from "@/lib/theme";
import { cn } from "@/lib/utils";

type Frame = Theme["effects"]["avatarFrame"];

// Formato da foto (o mesmo vale para as iniciais quando não há foto).
const SHAPE: Record<Frame, string> = {
  circle: "size-24 rounded-full",
  ring: "size-24 rounded-full",
  halo: "size-24 rounded-full",
  arch: "h-32 w-24 rounded-t-full rounded-b-[1.5rem]",
  organic: "size-28 rounded-[63%_37%_54%_46%/55%_48%_52%_45%]",
};

export function ProfileHeader({ profile }: { profile: PublicPage["profile"] }) {
  const initials = profile.displayName
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("");
  const { avatarFrame: frame, motion } = profile.theme.effects;
  const breathing = motion === "breathe";
  const shape = cn(SHAPE[frame], frame === "organic" && breathing && "motion-safe:animate-lt-morph");

  const picture = profile.avatarUrl ? (
    // eslint-disable-next-line @next/next/no-img-element -- já servida em 512px pelo /media
    <img src={profile.avatarUrl} alt="" width={96} height={96} className={cn(shape, "object-cover")} />
  ) : (
    <div
      aria-hidden
      className={cn(
        shape,
        "flex items-center justify-center bg-(--lt-button-bg) font-(family-name:--lt-font-heading) text-3xl text-(--lt-button-fg)",
      )}
    >
      {initials}
    </div>
  );

  return (
    <header className="flex flex-col items-center gap-3 text-center">
      <div
        className={cn(
          "relative",
          frame === "ring" && "rounded-full border-2 border-(--lt-accent) p-1.5",
          frame === "arch" && "rounded-t-full rounded-b-[1.9rem] border border-(--lt-accent) p-1.5",
          frame === "organic" && "drop-shadow-[0_10px_18px_rgb(0_0_0/0.18)]",
          frame === "circle" && "drop-shadow-[0_6px_14px_rgb(0_0_0/0.14)]",
        )}
      >
        {frame === "halo" && (
          <span
            aria-hidden
            className={cn(
              "absolute -inset-5 -z-10 rounded-full bg-(--lt-accent)/45 blur-xl",
              breathing && "motion-safe:animate-lt-breathe",
            )}
          />
        )}
        {picture}
      </div>
      <h1 className="font-(family-name:--lt-font-heading) text-3xl font-semibold leading-tight">
        {profile.displayName}
      </h1>
      {profile.bio && <p className="max-w-xs text-sm opacity-80">{profile.bio}</p>}
    </header>
  );
}
