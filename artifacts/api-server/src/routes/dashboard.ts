import { Router } from "express";
import { db } from "@workspace/db";
import {
  appointments,
  prescriptions,
  labs,
  adherenceLogs,
  healthMetrics,
} from "@workspace/db/schema";
import { eq, gte, desc } from "drizzle-orm";

const router = Router();

router.get("/dashboard", async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const allAppointments = await db.select().from(appointments);
    const upcoming = allAppointments.filter(
      (a) => a.status === "upcoming" && a.dateTime > now,
    );
    upcoming.sort((a, b) => a.dateTime.getTime() - b.dateTime.getTime());
    const nextAppointment = upcoming[0] ?? null;

    const allPrescriptions = await db.select().from(prescriptions);
    const activePrescriptionsCount = allPrescriptions.filter(
      (p) => p.status === "active",
    ).length;

    const allLabs = await db.select().from(labs);
    const pendingLabsCount = allLabs.filter((l) => l.status === "pending").length;

    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const todayEnd = new Date(todayStart.getTime() + 24 * 60 * 60 * 1000);
    const todayLogs = await db
      .select()
      .from(adherenceLogs)
      .where(gte(adherenceLogs.scheduledDate, todayStart));
    const overdueMedicationsToday = todayLogs.filter(
      (l) => !l.takenAt && !l.skipped && l.scheduledDate < now,
    ).length;

    const types = ["blood_pressure", "weight", "blood_sugar", "heart_rate"] as const;
    const latestMetricsRaw: Record<string, unknown> = {};
    for (const type of types) {
      const [row] = await db
        .select()
        .from(healthMetrics)
        .where(eq(healthMetrics.type, type))
        .orderBy(desc(healthMetrics.recordedAt))
        .limit(1);
      const key = type.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
      latestMetricsRaw[key] = row ?? null;
    }

    const monthLogs = await db
      .select()
      .from(adherenceLogs)
      .where(gte(adherenceLogs.scheduledDate, startOfMonth));
    const adherenceRateThisMonth =
      monthLogs.length > 0
        ? Math.round(
            (monthLogs.filter((l) => l.takenAt !== null).length /
              monthLogs.length) *
              100,
          )
        : null;

    res.json({
      upcomingAppointmentsCount: upcoming.length,
      nextAppointment,
      activePrescriptionsCount,
      pendingLabsCount,
      overdueMedicationsToday,
      latestMetrics: latestMetricsRaw,
      adherenceRateThisMonth,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
