import { Router } from "express";
import { db } from "@workspace/db";
import { healthMetrics } from "@workspace/db/schema";
import { eq, desc } from "drizzle-orm";
import {
  ListMetricsQueryParams,
  CreateMetricBody,
  DeleteMetricParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/metrics", async (req, res, next) => {
  try {
    const query = ListMetricsQueryParams.parse(req.query);
    let rows = await db
      .select()
      .from(healthMetrics)
      .orderBy(desc(healthMetrics.recordedAt));
    if (query.type) {
      rows = rows.filter((r) => r.type === query.type);
    }
    if (query.limit) {
      rows = rows.slice(0, query.limit);
    }
    res.json(rows);
  } catch (err) {
    next(err);
  }
});

router.post("/metrics", async (req, res, next) => {
  try {
    const body = CreateMetricBody.parse(req.body);
    const [row] = await db
      .insert(healthMetrics)
      .values({
        type: body.type,
        value: body.value,
        value2: body.value2 ?? null,
        unit: body.unit,
        recordedAt: body.recordedAt,
        notes: body.notes ?? null,
      })
      .returning();
    res.status(201).json(row);
  } catch (err) {
    next(err);
  }
});

router.delete("/metrics/:id", async (req, res, next) => {
  try {
    const { id } = DeleteMetricParams.parse(req.params);
    await db.delete(healthMetrics).where(eq(healthMetrics.id, id));
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

router.get("/metrics/latest", async (req, res, next) => {
  try {
    const types = [
      "blood_pressure",
      "weight",
      "blood_sugar",
      "heart_rate",
    ] as const;
    const results: Record<string, unknown> = {};
    for (const type of types) {
      const [row] = await db
        .select()
        .from(healthMetrics)
        .where(eq(healthMetrics.type, type))
        .orderBy(desc(healthMetrics.recordedAt))
        .limit(1);
      const key = type.replace(/_([a-z])/g, (_, c: string) => c.toUpperCase());
      results[key] = row ?? null;
    }
    res.json(results);
  } catch (err) {
    next(err);
  }
});

export default router;
