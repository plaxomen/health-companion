import { Router } from "express";
import { db } from "@workspace/db";
import { appointments } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  ListAppointmentsQueryParams,
  CreateAppointmentBody,
  UpdateAppointmentBody,
  GetAppointmentParams,
  UpdateAppointmentParams,
  DeleteAppointmentParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/appointments", async (req, res, next) => {
  try {
    const query = ListAppointmentsQueryParams.parse(req.query);
    let rows = await db.select().from(appointments).orderBy(appointments.dateTime);
    if (query.status) {
      rows = rows.filter((r) => r.status === query.status);
    }
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post("/appointments", async (req, res, next) => {
  try {
    const body = CreateAppointmentBody.parse(req.body);
    const [row] = await db
      .insert(appointments)
      .values({
        providerName: body.providerName,
        specialty: body.specialty,
        location: body.location,
        dateTime: body.dateTime,
        status: body.status ?? "upcoming",
        notes: body.notes ?? null,
      })
      .returning();
    return res.status(201).json(row);
  } catch (err) {
    return next(err);
  }
});

router.get("/appointments/:id", async (req, res, next) => {
  try {
    const { id } = GetAppointmentParams.parse(req.params);
    const [row] = await db
      .select()
      .from(appointments)
      .where(eq(appointments.id, id));
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/appointments/:id", async (req, res, next) => {
  try {
    const { id } = UpdateAppointmentParams.parse(req.params);
    const body = UpdateAppointmentBody.parse(req.body);
    const [row] = await db
      .update(appointments)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(appointments.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.delete("/appointments/:id", async (req, res, next) => {
  try {
    const { id } = DeleteAppointmentParams.parse(req.params);
    await db.delete(appointments).where(eq(appointments.id, id));
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
