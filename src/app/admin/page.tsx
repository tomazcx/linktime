import { count, eq } from "drizzle-orm";
import Link from "next/link";
import { Suspense } from "react";
import { PageLoading } from "@/components/admin/page-header";
import { buttonVariants } from "@/components/ui/button";
import { db } from "@/db";
import { classSlot, link, studio } from "@/db/schema";
import { getCurrentAdmin } from "@/lib/session";

export default function AdminPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <AdminHome />
    </Suspense>
  );
}

async function AdminHome() {
  const { profile } = await getCurrentAdmin();
  const [[studios], [slots], [links]] = await Promise.all([
    db.select({ n: count() }).from(studio).where(eq(studio.profileId, profile.id)),
    db.select({ n: count() }).from(classSlot).where(eq(classSlot.profileId, profile.id)),
    db.select({ n: count() }).from(link).where(eq(link.profileId, profile.id)),
  ]);

  const cards = [
    { href: "/admin/grade", label: "Aulas na grade", n: slots.n },
    { href: "/admin/estudios", label: "Estúdios", n: studios.n },
    { href: "/admin/links", label: "Links", n: links.n },
  ];

  return (
    <section className="flex flex-col gap-6">
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl font-semibold">Olá, {profile.displayName}</h1>
        <p className="text-sm text-muted-foreground">
          Sua página: <code>/{profile.slug}</code>
        </p>
      </div>
      <a
        href={`/${profile.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({ size: "lg", className: "self-start" })}
      >
        Ver minha página ↗
      </a>
      <ul className="grid grid-cols-3 gap-3">
        {cards.map((c) => (
          <li key={c.href}>
            <Link href={c.href} className="flex h-full flex-col gap-1 rounded-lg border p-4 hover:bg-muted/50">
              <span className="text-2xl font-semibold tabular-nums">{c.n}</span>
              <span className="text-xs text-muted-foreground">{c.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
