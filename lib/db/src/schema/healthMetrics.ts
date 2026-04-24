import {
  pgTable,
  serial,
  text,
  timestamp,
  pgEnum,
  doublePrecision,
} from "drizzle-orm/pg-core";

export const metricTypeEnum = pgEnum("metric_type", [
  "blood_pressure",
  "weight",
  "blood_sugar",
  "heart_rate",
]);

export const healthMetrics = pgTable("health_metrics", {
  id: serial("id").primaryKey(),
  type: metricTypeEnum("type").notNull(),
  value: doublePrecision("value").notNull(),
  value2: doublePrecision("value2"),
  unit: text("unit").notNull(),
  recordedAt: timestamp("recorded_at", { withTimezone: true }).notNull(),
  notes: text("notes"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type HealthMetric = typeof healthMetrics.$inferSelect;
export type InsertHealthMetric = typeof healthMetrics.$inferInsert;
