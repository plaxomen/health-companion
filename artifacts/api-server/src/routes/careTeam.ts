import { Router } from "express";
import { db } from "@workspace/db";
import { careTeamProviders } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  CreateCareTeamProviderBody,
  UpdateCareTeamProviderBody,
  GetCareTeamProviderParams,
  UpdateCareTeamProviderParams,
  DeleteCareTeamProviderParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/care-team", async (req, res, next) => {
  try {
    const rows = await db
      .select()
      .from(careTeamProviders)
      .orderBy(careTeamProviders.name);
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post("/care-team", async (req, res, next) => {
  try {
    const body = CreateCareTeamProviderBody.parse(req.body);
    const [row] = await db
      .insert(careTeamProviders)
      .values({
        name: body.name,
        specialty: body.specialty,
        clinicName: body.clinicName ?? null,
        phone: body.phone ?? null,
        fax: body.fax ?? null,
        address: body.address ?? null,
        city: body.city ?? null,
        state: body.state ?? null,
        zip: body.zip ?? null,
        acceptingPatients: body.acceptingPatients ?? true,
        notes: body.notes ?? null,
      })
      .returning();
    return res.status(201).json(row);
  } catch (err) {
    return next(err);
  }
});

router.get("/care-team/:id", async (req, res, next) => {
  try {
    const { id } = GetCareTeamProviderParams.parse(req.params);
    const [row] = await db
      .select()
      .from(careTeamProviders)
      .where(eq(careTeamProviders.id, id));
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/care-team/:id", async (req, res, next) => {
  try {
    const { id } = UpdateCareTeamProviderParams.parse(req.params);
    const body = UpdateCareTeamProviderBody.parse(req.body);
    const [row] = await db
      .update(careTeamProviders)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(careTeamProviders.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.delete("/care-team/:id", async (req, res, next) => {
  try {
    const { id } = DeleteCareTeamProviderParams.parse(req.params);
    await db.delete(careTeamProviders).where(eq(careTeamProviders.id, id));
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
