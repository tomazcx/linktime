import type { Theme } from "@/lib/theme";

type Ornament = Exclude<Theme["effects"]["ornament"], "none">;

// Desenhos de linha em viewBox 48×24, na cor de destaque.
const SHAPES: Record<Ornament, React.ReactNode> = {
  lotus: (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round">
      <path d="M24 4C28 9 28 15 24 20C20 15 20 9 24 4Z" />
      <path d="M24 20C17 19 13 14 12 9C17 10 21 13 24 20Z" />
      <path d="M24 20C31 19 35 14 36 9C31 10 27 13 24 20Z" />
      <path d="M24 20C16 21 9 18 6 14C12 13 18 15 24 20Z" />
      <path d="M24 20C32 21 39 18 42 14C36 13 30 15 24 20Z" />
    </g>
  ),
  leaf: (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round" strokeLinecap="round">
      <path d="M7 17C18 13 30 12.5 41 8" />
      <path d="M16 14.2C15 10 17.5 6.5 21 5.5C21.2 9.5 19.5 12.5 16 14.2Z" />
      <path d="M24 12.6C25.5 16.2 28.5 18.3 32.5 18.5C31.5 15 28.5 12.8 24 12.6Z" />
      <path d="M31 11C30.5 7 33 4.2 36.5 3.5C36.5 7.3 34.5 9.8 31 11Z" />
    </g>
  ),
  moon: (
    <g fill="currentColor">
      <path d="M11 7a5 5 0 1 0 0 10a2.2 5 0 1 1 0-10z" />
      <circle cx="24" cy="12" r="4.5" />
      <path d="M37 7a5 5 0 1 1 0 10a2.2 5 0 1 0 0-10z" />
    </g>
  ),
  sun: (
    <g fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round">
      <path d="M8 19H40" />
      <path d="M17 19a7 7 0 0 1 14 0" />
      <path d="M24 5.5V8.5M15.5 9L17.5 11M32.5 9L30.5 11M11.5 14.5H14M34 14.5H36.5" />
    </g>
  ),
  wave: (
    <path
      d="M3 12q5.25-7 10.5 0t10.5 0t10.5 0t10.5 0"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.4"
      strokeLinecap="round"
    />
  ),
  sparkle: (
    <g fill="currentColor">
      <path d="M24 3C25 9.5 26.5 11 33 12C26.5 13 25 14.5 24 21C23 14.5 21.5 13 15 12C21.5 11 23 9.5 24 3Z" />
      <path d="M9 10C9.5 13 10 13.5 13 14C10 14.5 9.5 15 9 18C8.5 15 8 14.5 5 14C8 13.5 8.5 13 9 10Z" />
      <path d="M39 6C39.4 8.4 39.8 8.8 42 9.2C39.8 9.6 39.4 10 39 12.4C38.6 10 38.2 9.6 36 9.2C38.2 8.8 38.6 8.4 39 6Z" />
    </g>
  ),
};

export function OrnamentShape({ ornament, className }: { ornament: Ornament; className?: string }) {
  return (
    <svg viewBox="0 0 48 24" width="48" height="24" aria-hidden className={className}>
      {SHAPES[ornament]}
    </svg>
  );
}

/** Divisor decorativo: linha · desenho · linha. */
export function OrnamentDivider({ ornament }: { ornament: Theme["effects"]["ornament"] }) {
  if (ornament === "none") return null;
  return (
    <div aria-hidden className="flex items-center justify-center gap-3 text-(--lt-accent)">
      <span className="h-px w-12 bg-current opacity-50" />
      <OrnamentShape ornament={ornament} />
      <span className="h-px w-12 bg-current opacity-50" />
    </div>
  );
}
