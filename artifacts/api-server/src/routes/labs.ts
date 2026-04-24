import { Router } from "express";
import { db } from "@workspace/db";
import { labs } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  ListLabsQueryParams,
  CreateLabBody,
  UpdateLabBody,
  GetLabParams,
  UpdateLabParams,
  DeleteLabParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/labs", async (req, res, next) => {
  try {
    const query = ListLabsQueryParams.parse(req.query);
    let rows = await db.select().from(labs).orderBy(labs.orderedDate);
    if (query.status) {
      rows = rows.filter((r) => r.status === query.status);
    }
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post("/labs", async (req, res, next) => {
  try {
    const body = CreateLabBody.parse(req.body);
    const [row] = await db
      .insert(labs)
      .values({
        testName: body.testName,
        orderedBy: body.orderedBy,
        orderedDate: body.orderedDate,
        status: body.status ?? "pending",
        resultValue: body.resultValue ?? null,
        resultUnit: body.resultUnit ?? null,
        referenceRange: body.referenceRange ?? null,
        resultedDate: body.resultedDate ?? null,
        notes: body.notes ?? null,
      })
      .returning();
    return res.status(201).json(row);
  } catch (err) {
    return next(err);
  }
});

router.get("/labs/:id", async (req, res, next) => {
  try {
    const { id } = GetLabParams.parse(req.params);
    const [row] = await db.select().from(labs).where(eq(labs.id, id));
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/labs/:id", async (req, res, next) => {
  try {
    const { id } = UpdateLabParams.parse(req.params);
    const body = UpdateLabBody.parse(req.body);
    const [row] = await db
      .update(labs)
      .set({
        ...body,
        updatedAt: new Date(),
      })
      .where(eq(labs.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.delete("/labs/:id", async (req, res, next) => {
  try {
    const { id } = DeleteLabParams.parse(req.params);
    await db.delete(labs).where(eq(labs.id, id));
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
