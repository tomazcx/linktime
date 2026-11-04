"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { useAdminHref } from "./admin-base";

// Caminhos relativos à base do painel.
const items: { path: string; label: string; match?: string[] }[] = [
  { path: "", label: "Próximos dias", match: ["/agenda"] },
  { path: "/grade", label: "Grade" },
  { path: "/ferias", label: "Férias" },
  { path: "/estudios", label: "Estúdios" },
  { path: "/links", label: "Links" },
  { path: "/aparencia", label: "Aparência" },
  { path: "/metricas", label: "Métricas" },
  { path: "/perfil", label: "Perfil" },
];

/**
 * Tira o primeiro segmento: no servidor o pathname é o interno (/admin/...) e no
 * navegador é o público (/<segredo>/...). Assim os dois marcam a mesma aba.
 */
function relativePath(pathname: string) {
  return pathname.replace(/^\/[^/]+/, "");
}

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
  const adminHref = useAdminHref();
  const current = pathname === null ? null : relativePath(pathname);
  return (
    <nav aria-label="Painel" className="-mx-4 overflow-x-auto px-4">
      <ul className="flex gap-1 border-b">
        {items.map((item) => {
          const active =
            current !== null &&
            (item.path === ""
              ? current === "" || (item.match ?? []).some((m) => current.startsWith(m))
              : current.startsWith(item.path));
          return (
            <li key={item.path}>
              <Link
                href={adminHref(item.path)}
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
