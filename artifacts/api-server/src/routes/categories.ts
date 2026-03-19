import { Router } from "express";
import { db, categoriesTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const categories = await db.select().from(categoriesTable).orderBy(categoriesTable.name);
    res.json({ categories });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      description: z.string().optional(),
      icon: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const [category] = await db.insert(categoriesTable).values({
      name: data.name,
      description: data.description || null,
      icon: data.icon || null,
    }).returning();
    res.status(201).json(category);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const schema = z.object({
      name: z.string().optional(),
      description: z.string().optional(),
      icon: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const [category] = await db.update(categoriesTable).set({ ...data, updatedAt: new Date() }).where(eq(categoriesTable.id, id)).returning();
    if (!category) { res.status(404).json({ error: "not_found", message: "Category not found" }); return; }
    res.json(category);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(categoriesTable).where(eq(categoriesTable.id, id));
    res.json({ success: true, message: "Category deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
