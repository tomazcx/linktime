import {
  boolean,
  date,
  index,
  integer,
  jsonb,
  pgEnum,
  pgTable,
  primaryKey,
  smallint,
  text,
  time,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";
import { defaultTheme, type Theme } from "@/lib/theme";
import { user } from "./auth";

const timestamps = {
  createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp({ withTimezone: true })
    .notNull()
    .defaultNow()
    .$onUpdate(() => new Date()),
};

export const memberRole = pgEnum("member_role", ["OWNER", "ADMIN"]);
export const exceptionType = pgEnum("class_exception_type", ["CANCELED", "CHANGED", "EXTRA"]);
export const linkKind = pgEnum("link_kind", ["SOCIAL", "BUTTON"]);
export const clickTargetType = pgEnum("click_target_type", ["LINK", "CLASS"]);

export const profile = pgTable("profile", {
  id: uuid().primaryKey().defaultRandom(),
  slug: text().notNull().unique(),
  displayName: text().notNull(),
  bio: text(),
  avatarUrl: text(),
  theme: jsonb().$type<Theme>().notNull().default(defaultTheme),
  customDomain: text().unique(),
  timezone: text().notNull().default("America/Sao_Paulo"),
  ...timestamps,
});

export const profileMember = pgTable(
  "profile_member",
  {
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    userId: text()
      .notNull()
      .references(() => user.id, { onDelete: "cascade" }),
    role: memberRole().notNull().default("OWNER"),
    createdAt: timestamps.createdAt,
  },
  (t) => [primaryKey({ columns: [t.profileId, t.userId] })],
);

export const studio = pgTable(
  "studio",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    name: text().notNull(),
    address: text(),
    mapsUrl: text(),
    bookingUrl: text().notNull(),
    instagram: text(),
    color: text().notNull(),
    notes: text(),
    ...timestamps,
  },
  (t) => [index().on(t.profileId)],
);

export const classSlot = pgTable(
  "class_slot",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    studioId: uuid()
      .notNull()
      .references(() => studio.id, { onDelete: "restrict" }),
    weekday: smallint().notNull(), // 0 = domingo … 6 = sábado
    startTime: time().notNull(),
    durationMin: integer().notNull(),
    title: text().notNull(),
    level: text(),
    notes: text(),
    bookingUrlOverride: text(),
    active: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.profileId)],
);

export const classException = pgTable(
  "class_exception",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    classSlotId: uuid().references(() => classSlot.id, { onDelete: "cascade" }),
    date: date({ mode: "string" }).notNull(),
    type: exceptionType().notNull(),
    startTime: time(),
    durationMin: integer(),
    title: text(),
    studioId: uuid().references(() => studio.id, { onDelete: "restrict" }),
    notes: text(),
    bookingUrlOverride: text(),
    reason: text(),
    ...timestamps,
  },
  (t) => [
    index().on(t.profileId, t.date),
    // uma exceção CANCELED/CHANGED por ocorrência; EXTRA não tem slot
    uniqueIndex().on(t.classSlotId, t.date),
  ],
);

export const blackout = pgTable(
  "blackout",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    startDate: date({ mode: "string" }).notNull(),
    endDate: date({ mode: "string" }).notNull(),
    reason: text(),
    studioId: uuid().references(() => studio.id, { onDelete: "cascade" }),
    ...timestamps,
  },
  (t) => [index().on(t.profileId, t.startDate)],
);

export const link = pgTable(
  "link",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    kind: linkKind().notNull().default("BUTTON"),
    label: text().notNull(),
    url: text().notNull(),
    icon: text(),
    position: integer().notNull().default(0),
    highlighted: boolean().notNull().default(false),
    startsAt: timestamp({ withTimezone: true }),
    endsAt: timestamp({ withTimezone: true }),
    active: boolean().notNull().default(true),
    ...timestamps,
  },
  (t) => [index().on(t.profileId, t.position)],
);

export const clickEvent = pgTable(
  "click_event",
  {
    id: uuid().primaryKey().defaultRandom(),
    profileId: uuid()
      .notNull()
      .references(() => profile.id, { onDelete: "cascade" }),
    targetType: clickTargetType().notNull(),
    targetId: uuid().notNull(),
    occurredAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
    referer: text(),
  },
  (t) => [index().on(t.profileId, t.occurredAt), index().on(t.targetType, t.targetId)],
);

/** Tentativas de login, para limitar força bruta (por IP e por conta). IP guardado como hash. */
export const loginAttempt = pgTable(
  "login_attempt",
  {
    id: uuid().primaryKey().defaultRandom(),
    ipHash: text().notNull(),
    email: text().notNull(),
    success: boolean().notNull(),
    createdAt: timestamp({ withTimezone: true }).notNull().defaultNow(),
  },
  (t) => [index().on(t.ipHash, t.createdAt), index().on(t.email, t.createdAt)],
);
