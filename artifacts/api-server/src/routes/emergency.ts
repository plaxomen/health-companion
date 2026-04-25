import { Router } from "express";
import { db } from "@workspace/db";
import { eq } from "drizzle-orm";
import { emergencyProfiles } from "@workspace/db/schema";
import { UpsertEmergencyProfileBody } from "@workspace/api-zod";

const router = Router();

router.get("/emergency-profile", async (req, res, next) => {
  try {
    const rows = await db.select().from(emergencyProfiles).limit(1);
    if (!rows[0]) {
      const [created] = await db
        .insert(emergencyProfiles)
        .values({})
        .returning();
      return res.json(created);
    }
    return res.json(rows[0]);
  } catch (err) {
    return next(err);
  }
});

router.put("/emergency-profile", async (req, res, next) => {
  try {
    const body = UpsertEmergencyProfileBody.parse(req.body);
    const existing = await db.select().from(emergencyProfiles).limit(1);
    if (!existing[0]) {
      const [row] = await db
        .insert(emergencyProfiles)
        .values({
          bloodType: body.bloodType ?? null,
          allergies: body.allergies ?? [],
          currentConditions: body.currentConditions ?? [],
          emergencyContacts: body.emergencyContacts ?? [],
          insuranceMemberId: body.insuranceMemberId ?? null,
          insuranceGroupId: body.insuranceGroupId ?? null,
          insuranceProvider: body.insuranceProvider ?? null,
          updatedAt: new Date(),
        })
        .returning();
      return res.json(row);
    }
    const [row] = await db
      .update(emergencyProfiles)
      .set({
        bloodType: body.bloodType ?? null,
        allergies: body.allergies ?? existing[0].allergies,
        currentConditions:
          body.currentConditions ?? existing[0].currentConditions,
        emergencyContacts:
          body.emergencyContacts ?? existing[0].emergencyContacts,
        insuranceMemberId: body.insuranceMemberId ?? null,
        insuranceGroupId: body.insuranceGroupId ?? null,
        insuranceProvider: body.insuranceProvider ?? null,
        updatedAt: new Date(),
      })
      .where(eq(emergencyProfiles.id, existing[0].id))
      .returning();
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

export default router;
