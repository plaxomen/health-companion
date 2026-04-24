import { Router } from "express";
import { db } from "@workspace/db";
import { pharmacies } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import {
  ListPharmaciesQueryParams,
  CreatePharmacyBody,
  GetPharmacyParams,
  UpdatePharmacyParams,
  UpdatePharmacyBody,
  DeletePharmacyParams,
} from "@workspace/api-zod";

const router = Router();

router.get("/pharmacies", async (req, res, next) => {
  try {
    const query = ListPharmaciesQueryParams.parse(req.query);
    let rows = await db.select().from(pharmacies).orderBy(pharmacies.name);
    if (query.search) {
      const s = query.search.toLowerCase();
      rows = rows.filter(
        (r) =>
          r.name.toLowerCase().includes(s) ||
          r.city.toLowerCase().includes(s) ||
          r.address.toLowerCase().includes(s) ||
          r.zip.toLowerCase().includes(s),
      );
    }
    if (query.zip) {
      rows = rows.filter((r) => r.zip === query.zip);
    }
    return res.json(rows);
  } catch (err) {
    return next(err);
  }
});

router.post("/pharmacies", async (req, res, next) => {
  try {
    const body = CreatePharmacyBody.parse(req.body);
    const [row] = await db
      .insert(pharmacies)
      .values({
        name: body.name,
        address: body.address,
        city: body.city,
        state: body.state,
        zip: body.zip,
        phone: body.phone,
        hours: body.hours ?? null,
        latitude: body.latitude,
        longitude: body.longitude,
        acceptsInsurance: body.acceptsInsurance ?? true,
      })
      .returning();
    return res.status(201).json(row);
  } catch (err) {
    return next(err);
  }
});

router.get("/pharmacies/:id", async (req, res, next) => {
  try {
    const { id } = GetPharmacyParams.parse(req.params);
    const [row] = await db
      .select()
      .from(pharmacies)
      .where(eq(pharmacies.id, id));
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.patch("/pharmacies/:id", async (req, res, next) => {
  try {
    const { id } = UpdatePharmacyParams.parse(req.params);
    const body = UpdatePharmacyBody.parse(req.body);
    const [row] = await db
      .update(pharmacies)
      .set({
        ...body,
      })
      .where(eq(pharmacies.id, id))
      .returning();
    if (!row) return res.status(404).json({ message: "Not found" });
    return res.json(row);
  } catch (err) {
    return next(err);
  }
});

router.delete("/pharmacies/:id", async (req, res, next) => {
  try {
    const { id } = DeletePharmacyParams.parse(req.params);
    await db.delete(pharmacies).where(eq(pharmacies.id, id));
    return res.status(204).send();
  } catch (err) {
    return next(err);
  }
});

export default router;
