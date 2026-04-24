import {
  pgTable,
  serial,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const appointmentStatusEnum = pgEnum("appointment_status", [
  "upcoming",
  "past",
  "cancelled",
]);

export const appointments = pgTable("appointments", {
  id: serial("id").primaryKey(),
  providerName: text("provider_name").notNull(),
  specialty: text("specialty").notNull(),
  location: text("location").notNull(),
  dateTime: timestamp("date_time", { withTimezone: true }).notNull(),
  status: appointmentStatusEnum("status").notNull().default("upcoming"),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Appointment = typeof appointments.$inferSelect;
export type InsertAppointment = typeof appointments.$inferInsert;
