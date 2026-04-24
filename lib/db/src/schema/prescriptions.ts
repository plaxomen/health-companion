import {
  pgTable,
  serial,
  text,
  timestamp,
  pgEnum,
  integer,
  json,
} from "drizzle-orm/pg-core";

export const prescriptionStatusEnum = pgEnum("prescription_status", [
  "active",
  "past",
]);

export const prescriptions = pgTable("prescriptions", {
  id: serial("id").primaryKey(),
  medicationName: text("medication_name").notNull(),
  dosage: text("dosage").notNull(),
  frequency: text("frequency").notNull(),
  prescriber: text("prescriber").notNull(),
  startDate: timestamp("start_date", { withTimezone: true }).notNull(),
  endDate: timestamp("end_date", { withTimezone: true }),
  status: prescriptionStatusEnum("status").notNull().default("active"),
  refillsRemaining: integer("refills_remaining").notNull().default(0),
  reminderTimes: json("reminder_times").$type<string[]>().notNull().default([]),
  lastRefillRequestedAt: timestamp("last_refill_requested_at", {
    withTimezone: true,
  }),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Prescription = typeof prescriptions.$inferSelect;
export type InsertPrescription = typeof prescriptions.$inferInsert;
