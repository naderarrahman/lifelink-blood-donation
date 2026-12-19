import { Router } from "express";
import { getDb } from "../../config/database.js";
import { contactSchema, parse } from "../../shared/domain.js";
import { asyncH, ok, rateLimit } from "../../middleware/index.js";

export const contactRouter = Router();

contactRouter.post("/contact", rateLimit(10), asyncH(async (req, res) => {
  const body = parse(contactSchema, req.body ?? {});
  const db = await getDb();
  const r = await db.collection("contactMessages").insertOne({ ...body, createdAt: new Date() } as any);
  ok(res, { id: String(r.insertedId) }, 201);
}));


