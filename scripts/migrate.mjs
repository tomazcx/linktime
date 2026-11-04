// Aplica as migrações de ./drizzle. JS puro (só dependências de produção), para
// rodar no pre-deploy do Railway: `npm run db:migrate:prod`.
import { drizzle } from "drizzle-orm/node-postgres";
import { migrate } from "drizzle-orm/node-postgres/migrator";
import pg from "pg";

const url = process.env.DATABASE_URL;
if (!url) {
  console.error("DATABASE_URL ausente");
  process.exit(1);
}

const pool = new pg.Pool({ connectionString: url, max: 1 });
try {
  await migrate(drizzle(pool), { migrationsFolder: "./drizzle" });
  console.log("Migrações aplicadas.");
} finally {
  await pool.end();
}
