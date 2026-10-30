"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

const items: { href: string; label: string; match?: string[] }[] = [
  { href: "/admin", label: "Próximos dias", match: ["/admin/agenda"] },
  { href: "/admin/grade", label: "Grade" },
  { href: "/admin/ferias", label: "Férias" },
  { href: "/admin/estudios", label: "Estúdios" },
  { href: "/admin/links", label: "Links" },
  { href: "/admin/aparencia", label: "Aparência" },
  { href: "/admin/metricas", label: "Métricas" },
  { href: "/admin/perfil", label: "Perfil" },
];

export function AdminNav() {
  const pathname = usePathname();
  const ref = useRef<HTMLDivElement>(null);
  // No celular as abas rolam na horizontal: mantém a aba atual à vista.
  useEffect(() => {
    ref.current
      ?.querySelector('[aria-current="page"]')
      ?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [pathname]);
  return (
    <div ref={ref}>
      <AdminNavList pathname={pathname} />
    </div>
  );
}

/** Sem pathname (fallback do Suspense) renderiza as abas sem marcar a ativa. */
export function AdminNavList({ pathname }: { pathname: string | null }) {
  return (
    <nav aria-label="Painel" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-1 border-b">
        {items.map((item) => {
          const active =
            pathname !== null &&
            (item.href === "/admin"
              ? pathname === "/admin" || (item.match ?? []).some((m) => pathname.startsWith(m))
              : pathname.startsWith(item.href));
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "-mb-px block border-b-2 border-transparent px-3 py-2 text-sm whitespace-nowrap text-muted-foreground transition hover:text-foreground",
                  active && "border-foreground font-medium text-foreground",
                )}
              >
                {item.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
