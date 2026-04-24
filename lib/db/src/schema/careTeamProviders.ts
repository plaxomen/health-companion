import {
  pgTable,
  serial,
  text,
  timestamp,
  boolean,
} from "drizzle-orm/pg-core";

export const careTeamProviders = pgTable("care_team_providers", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  specialty: text("specialty").notNull(),
  clinicName: text("clinic_name"),
  phone: text("phone"),
  fax: text("fax"),
  address: text("address"),
  city: text("city"),
  state: text("state"),
  zip: text("zip"),
  acceptingPatients: boolean("accepting_patients").notNull().default(true),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type CareTeamProvider = typeof careTeamProviders.$inferSelect;
export type InsertCareTeamProvider = typeof careTeamProviders.$inferInsert;
