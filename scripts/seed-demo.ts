// Dados de exemplo para desenvolvimento. Só roda se o perfil ainda não tiver estúdios.
import "dotenv/config";
import { count, eq } from "drizzle-orm";
import { db } from "@/db";
import { blackout, classException, classSlot, link, profile, studio } from "@/db/schema";
import { addDays, toLocalDate } from "@/lib/schedule/dates";
import { PROFILE_SLUG } from "@/lib/site";

async function main() {
  const slug = PROFILE_SLUG;
  const [p] = await db.select().from(profile).where(eq(profile.slug, slug));
  if (!p) throw new Error(`Perfil "${slug}" não existe. Rode npm run db:seed antes.`);

  const [{ n }] = await db.select({ n: count() }).from(studio).where(eq(studio.profileId, p.id));
  if (n > 0) {
    console.log("Perfil já tem estúdios; nada a fazer.");
    return;
  }

  const today = toLocalDate(new Date(), p.timezone);

  await db.transaction(async (tx) => {
    await tx
      .update(profile)
      .set({ bio: "Professora de yoga · Hatha, Vinyasa e Yin · respira que passa 🌿" })
      .where(eq(profile.id, p.id));

    const [lotus, prana] = await tx
      .insert(studio)
      .values([
        {
          profileId: p.id,
          name: "Estúdio Lótus",
          address: "Rua das Flores, 120",
          mapsUrl: "https://maps.google.com/?q=Rua+das+Flores+120",
          bookingUrl: "https://example.com/lotus/agendar",
          color: "#7d8f69",
          notes: "Agendar com 24h de antecedência",
        },
        {
          profileId: p.id,
          name: "Espaço Prana",
          address: "Av. Central, 900",
          bookingUrl: "https://example.com/prana/agendar",
          color: "#c97b4a",
        },
      ])
      .returning();

    const slots = await tx
      .insert(classSlot)
      .values([
        { profileId: p.id, studioId: lotus.id, weekday: 1, startTime: "07:00", durationMin: 60, title: "Hatha" },
        { profileId: p.id, studioId: prana.id, weekday: 1, startTime: "18:30", durationMin: 75, title: "Vinyasa", level: "Intermediário" },
        { profileId: p.id, studioId: lotus.id, weekday: 3, startTime: "07:00", durationMin: 60, title: "Hatha" },
        { profileId: p.id, studioId: prana.id, weekday: 4, startTime: "19:00", durationMin: 60, title: "Yin" },
        { profileId: p.id, studioId: lotus.id, weekday: 5, startTime: "08:00", durationMin: 60, title: "Hatha suave" },
      ])
      .returning();

    // Cancela a próxima ocorrência da primeira aula e cria uma extra no sábado da semana.
    const firstSlot = slots[0];
    let cancelDate = today;
    for (let i = 0; i < 7; i++) {
      const d = addDays(today, i);
      if (new Date(`${d}T00:00:00Z`).getUTCDay() === firstSlot.weekday) {
        cancelDate = d;
        break;
      }
    }
    await tx.insert(classException).values([
      { profileId: p.id, classSlotId: firstSlot.id, date: cancelDate, type: "CANCELED", reason: "Feriado" },
      {
        profileId: p.id,
        date: addDays(today, 3),
        type: "EXTRA",
        startTime: "09:00",
        durationMin: 90,
        title: "Yin + meditação",
        studioId: lotus.id,
      },
    ]);

    await tx.insert(blackout).values({
      profileId: p.id,
      startDate: `${today.slice(0, 4)}-12-20`,
      endDate: `${Number(today.slice(0, 4)) + 1}-01-05`,
      reason: "Férias",
    });

    await tx.insert(link).values([
      { profileId: p.id, kind: "SOCIAL", label: "Instagram", url: "https://instagram.com/", icon: "brand:instagram", position: 0 },
      { profileId: p.id, kind: "SOCIAL", label: "WhatsApp", url: "https://wa.me/5500000000000", icon: "brand:whatsapp", position: 1 },
      { profileId: p.id, kind: "SOCIAL", label: "Spotify", url: "https://open.spotify.com/", icon: "brand:spotify", position: 2 },
      { profileId: p.id, kind: "BUTTON", label: "Retiro de Yoga – Dezembro", url: "https://example.com/retiro", icon: "tent", highlighted: true, position: 3 },
      { profileId: p.id, kind: "BUTTON", label: "Aulas particulares", url: "https://wa.me/5500000000000", icon: "brand:whatsapp", position: 4 },
      { profileId: p.id, kind: "BUTTON", label: "Playlist das aulas", url: "https://open.spotify.com/", icon: "music", position: 5 },
    ]);
  });

  console.log(`Dados de exemplo criados para /${slug}`);
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
