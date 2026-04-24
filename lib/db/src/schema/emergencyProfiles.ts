import {
  pgTable,
  serial,
  text,
  timestamp,
  json,
} from "drizzle-orm/pg-core";

export type EmergencyContact = {
  name: string;
  relationship: string;
  phone: string;
};

export const emergencyProfiles = pgTable("emergency_profiles", {
  id: serial("id").primaryKey(),
  bloodType: text("blood_type"),
  allergies: json("allergies").$type<string[]>().notNull().default([]),
  currentConditions: json("current_conditions")
    .$type<string[]>()
    .notNull()
    .default([]),
  emergencyContacts: json("emergency_contacts")
    .$type<EmergencyContact[]>()
    .notNull()
    .default([]),
  insuranceMemberId: text("insurance_member_id"),
  insuranceGroupId: text("insurance_group_id"),
  insuranceProvider: text("insurance_provider"),
  updatedAt: timestamp("updated_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export type EmergencyProfile = typeof emergencyProfiles.$inferSelect;
export type InsertEmergencyProfile = typeof emergencyProfiles.$inferInsert;
