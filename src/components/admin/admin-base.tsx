"use client";

import { createContext, useContext } from "react";

// O caminho secreto do painel vem do servidor (ADMIN_PATH) para os componentes de cliente.
const AdminBaseContext = createContext<string | null>(null);

export function AdminBaseProvider({ base, children }: { base: string; children: React.ReactNode }) {
  return <AdminBaseContext value={base}>{children}</AdminBaseContext>;
}

export function useAdminHref() {
  const base = useContext(AdminBaseContext);
  if (base === null) throw new Error("useAdminHref fora do AdminBaseProvider");
  return (path = "") => `${base}${path}`;
}
