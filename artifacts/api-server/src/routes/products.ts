import { Router } from "express";
import { db, productsTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

const productSchema = z.object({
  title: z.string().min(1),
  description: z.string().min(1),
  type: z.enum(["physical", "digital"]),
  category: z.string().min(1),
  price: z.number().positive(),
  stock: z.number().int().optional(),
  imageUrl: z.string().optional(),
  downloadUrl: z.string().optional(),
  isActive: z.boolean().optional(),
});

router.get("/", async (req, res) => {
  try {
    const { type, category } = req.query;
    const conditions: SQL[] = [eq(productsTable.isActive, true)];
    if (type) conditions.push(eq(productsTable.type, type as any));
    if (category) conditions.push(eq(productsTable.category, category as string));
    const products = await db.select().from(productsTable).where(and(...conditions));
    res.json({ products, total: products.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.get("/all", authMiddleware, requireRole("admin"), async (_req, res) => {
  try {
    const products = await db.select().from(productsTable);
    res.json({ products, total: products.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const data = productSchema.parse(req.body);
    const [product] = await db.insert(productsTable).values({
      ...data,
      price: String(data.price),
      isActive: data.isActive ?? true,
    }).returning();
    res.status(201).json(product);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [product] = await db.select().from(productsTable).where(eq(productsTable.id, parseInt(req.params.id))).limit(1);
    if (!product) { res.status(404).json({ error: "not_found", message: "Product not found" }); return; }
    res.json(product);
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const data = productSchema.partial().parse(req.body);
    const updates: any = { ...data, updatedAt: new Date() };
    if (data.price !== undefined) updates.price = String(data.price);
    const [product] = await db.update(productsTable).set(updates).where(eq(productsTable.id, parseInt(req.params.id))).returning();
    if (!product) { res.status(404).json({ error: "not_found", message: "Product not found" }); return; }
    res.json(product);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    await db.delete(productsTable).where(eq(productsTable.id, parseInt(req.params.id)));
    res.json({ success: true, message: "Product deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
