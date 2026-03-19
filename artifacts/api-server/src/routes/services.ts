import { Router } from "express";
import { db, servicesTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

const serviceSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  category: z.string().min(1),
  price: z.number().positive(),
  priceType: z.enum(["fixed", "hourly", "starting_at"]),
  duration: z.string().optional(),
  imageUrl: z.string().optional(),
  isFeatured: z.boolean().optional(),
  isActive: z.boolean().optional(),
});

router.get("/", async (req, res) => {
  try {
    const { featured } = req.query;
    const conditions: SQL[] = [eq(servicesTable.isActive, true)];
    if (featured === "true") conditions.push(eq(servicesTable.isFeatured, true));
    const services = await db.select().from(servicesTable).where(and(...conditions));
    res.json({ services, total: services.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.get("/all", authMiddleware, requireRole("admin"), async (_req, res) => {
  try {
    const services = await db.select().from(servicesTable);
    res.json({ services, total: services.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const data = serviceSchema.parse(req.body);
    const [service] = await db.insert(servicesTable).values({
      ...data,
      price: String(data.price),
      isActive: data.isActive ?? true,
    }).returning();
    res.status(201).json(service);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [service] = await db.select().from(servicesTable).where(eq(servicesTable.id, parseInt(req.params.id))).limit(1);
    if (!service) { res.status(404).json({ error: "not_found", message: "Service not found" }); return; }
    res.json(service);
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const data = serviceSchema.partial().parse(req.body);
    const updates: any = { ...data, updatedAt: new Date() };
    if (data.price !== undefined) updates.price = String(data.price);
    const [service] = await db.update(servicesTable).set(updates).where(eq(servicesTable.id, parseInt(req.params.id))).returning();
    if (!service) { res.status(404).json({ error: "not_found", message: "Service not found" }); return; }
    res.json(service);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    await db.delete(servicesTable).where(eq(servicesTable.id, parseInt(req.params.id)));
    res.json({ success: true, message: "Service deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
