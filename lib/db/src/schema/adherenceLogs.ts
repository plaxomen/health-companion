import {
  pgTable,
  serial,
  integer,
  timestamp,
  boolean,
  text,
} from "drizzle-orm/pg-core";
import { prescriptions } from "./prescriptions";

export const adherenceLogs = pgTable("adherence_logs", {
  id: serial("id").primaryKey(),
  prescriptionId: integer("prescription_id")
    .notNull()
    .references(() => prescriptions.id, { onDelete: "cascade" }),
  scheduledDate: timestamp("scheduled_date", { withTimezone: true }).notNull(),
  scheduledTime: text("scheduled_time").notNull(),
  takenAt: timestamp("taken_at", { withTimezone: true }),
  skipped: boolean("skipped").notNull().default(false),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type AdherenceLog = typeof adherenceLogs.$inferSelect;
export type InsertAdherenceLog = typeof adherenceLogs.$inferInsert;
