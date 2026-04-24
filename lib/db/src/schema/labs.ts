import {
  pgTable,
  serial,
  text,
  timestamp,
  pgEnum,
} from "drizzle-orm/pg-core";

export const labStatusEnum = pgEnum("lab_status", [
  "pending",
  "resulted",
  "reviewed",
]);

export const labs = pgTable("labs", {
  id: serial("id").primaryKey(),
  testName: text("test_name").notNull(),
  orderedBy: text("ordered_by").notNull(),
  orderedDate: timestamp("ordered_date", { withTimezone: true }).notNull(),
  status: labStatusEnum("status").notNull().default("pending"),
  resultValue: text("result_value"),
  resultUnit: text("result_unit"),
  referenceRange: text("reference_range"),
  resultedDate: timestamp("resulted_date", { withTimezone: true }),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type Lab = typeof labs.$inferSelect;
export type InsertLab = typeof labs.$inferInsert;
