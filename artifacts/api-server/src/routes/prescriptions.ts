import { Router } from "express";
import { db } from "@workspace/db";
import { prescriptions } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  ListPrescriptionsQueryParams,
  CreatePrescriptionBody,
  UpdatePrescriptionBody,
  GetPrescriptionParams,
  UpdatePrescriptionParams,
  RequestRefillParams,
  UpdatePrescriptionRemindersParams,
  UpdatePrescriptionRemindersBody,
  DeletePrescriptionParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/prescriptions", async (req, res, next) => {
  try {
    const query = ListPrescriptionsQueryParams.parse(req.query);
    let rows = await db.select().from(prescriptions).orderBy(prescriptions.createdAt);
    if (query.status) {
      rows = rows.filter((r) => r.status === query.status);
    }
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post("/prescriptions", async (req, res, next) => {
  try {
    const body = CreatePrescriptionBody.parse(req.body);
    const [row] = await db
      .insert(prescriptions)
      .values({
        medicationName: body.medicationName,
        dosage: body.dosage,
        frequency: body.frequency,
        prescriber: body.prescriber,
        startDate: body.startDate,
        endDate: body.endDate ?? null,
        status: body.status ?? "active",
        refillsRemaining: body.refillsRemaining ?? 0,
        reminderTimes: body.reminderTimes ?? [],
      })
      .returning();
    return res.status(201).json(row);
  } catch (err) {
    return next(err);
  }
});

router.get("/prescriptions/:id", async (req, res, next) => {
  try {
    const { id } = GetPrescriptionParams.parse(req.params);
    const [row] = await db
      .select()
      .from(prescriptions)
      .where(eq(prescriptions.id, id));
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/prescriptions/:id", async (req, res, next) => {
  try {
    const { id } = UpdatePrescriptionParams.parse(req.params);
    const body = UpdatePrescriptionBody.parse(req.body);
    const [row] = await db
      .update(prescriptions)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(prescriptions.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.post("/prescriptions/:id/request-refill", async (req, res, next) => {
  try {
    const { id } = RequestRefillParams.parse(req.params);
    const [row] = await db
      .update(prescriptions)
      .set({
        lastRefillRequestedAt: new Date(),
        updatedAt: new Date(),
      })
      .where(eq(prescriptions.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/prescriptions/:id/reminders", async (req, res, next) => {
  try {
    const { id } = UpdatePrescriptionRemindersParams.parse(req.params);
    const body = UpdatePrescriptionRemindersBody.parse(req.body);
    const [row] = await db
      .update(prescriptions)
      .set({
        reminderTimes: body.reminderTimes,
        updatedAt: new Date(),
      })
      .where(eq(prescriptions.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.delete("/prescriptions/:id", async (req, res, next) => {
  try {
    const { id } = DeletePrescriptionParams.parse(req.params);
    await db.delete(prescriptions).where(eq(prescriptions.id, id));
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
