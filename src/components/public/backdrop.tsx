import type { Theme } from "@/lib/theme";
import { GLOW_BACKGROUND, GLOW_FULL_HEIGHT, textureStyle } from "@/lib/theme-effects";
import { cn } from "@/lib/utils";

/** Camadas decorativas atrás do conteúdo: luz ambiente e textura. */
export function Backdrop({ theme, compact = false }: { theme: Theme; compact?: boolean }) {
  const { glow, motion } = theme.effects;
  const texture = textureStyle(theme);
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
      {glow !== "none" && (
        <div
          className={cn(
            "absolute inset-x-[-10%] top-0",
            compact || GLOW_FULL_HEIGHT[glow] ? "bottom-0" : "h-[44rem]",
            motion === "breathe" && "origin-top motion-safe:animate-lt-drift",
          )}
          style={{ backgroundImage: GLOW_BACKGROUND[glow] }}
        />
      )}
      {texture && <div className="absolute inset-0" style={texture} />}
    </div>
  );
}
