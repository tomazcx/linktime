import "dotenv/config";
import { syncAdminFromEnv } from "@/lib/admin-sync";

// O servidor já faz isso ao subir; o script serve para preparar o banco antes (CI, deploy).
syncAdminFromEnv()
  .then(({ email, slug }) => {
    console.log(`Seed ok: perfil "${slug}" e admin ${email}`);
    process.exit(0);
  })
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
