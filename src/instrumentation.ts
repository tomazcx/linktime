export async function register() {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const { syncAdminFromEnv } = await import("@/lib/admin-sync");
  try {
    const { email, changed } = await syncAdminFromEnv();
    console.log(`[admin] credenciais do .env aplicadas (${email}${changed ? ", atualizadas" : ""})`);
  } catch (error) {
    // Não derruba o site público: só o login fica indisponível até corrigir o .env.
    console.error("[admin] não foi possível aplicar as credenciais do .env:", error);
  }
}
