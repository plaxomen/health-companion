import { Router } from "express";
import { db } from "@workspace/db";
import { adherenceLogs, prescriptions } from "@workspace/db/schema";
import { eq, sql } from "drizzle-orm";
import {
  ListAdherenceQueryParams,
  LogAdherenceBody,
} from "@workspace/api-zod";

const router = Router();

router.get("/adherence", async (req, res, next) => {
  try {
    const query = ListAdherenceQueryParams.parse(req.query);
    let rows = await db
      .select()
      .from(adherenceLogs)
      .orderBy(adherenceLogs.scheduledDate);
    if (query.prescriptionId) {
      rows = rows.filter((r) => r.prescriptionId === query.prescriptionId);
    }
    if (query.date) {
      const dateStr = query.date.toISOString().split("T")[0];
      rows = rows.filter(
        (r) => r.scheduledDate.toISOString().split("T")[0] === dateStr,
      );
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/adherence", async (req, res, next) => {
  try {
    const body = LogAdherenceBody.parse(req.body);
    const [row] = await db
      .insert(adherenceLogs)
      .values({
        prescriptionId: body.prescriptionId,
        scheduledDate: body.scheduledDate,
        scheduledTime: body.scheduledTime,
        takenAt: body.takenAt ?? null,
        skipped: body.skipped ?? false,
      })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

router.get("/adherence/summary", async (req, res, next) => {
  try {
    const rxList = await db.select().from(prescriptions);
    const summary = await Promise.all(
      rxList.map(async (rx) => {
        const logs = await db
          .select()
          .from(adherenceLogs)
          .where(eq(adherenceLogs.prescriptionId, rx.id));
        const totalScheduled = logs.length;
        const totalTaken = logs.filter((l) => l.takenAt !== null).length;
        const totalSkipped = logs.filter((l) => l.skipped).length;
        const adherenceRate =
          totalScheduled > 0
            ? Math.round((totalTaken / totalScheduled) * 100)
            : 0;
        return {
          prescriptionId: rx.id,
          medicationName: rx.medicationName,
          totalScheduled,
          totalTaken,
          totalSkipped,
          adherenceRate,
        };
      }),
    );
    res.json(summary);
  } catch (err) {
    next(err);
  }
});

export default router;
