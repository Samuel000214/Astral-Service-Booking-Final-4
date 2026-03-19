import { Router } from "express";
import { db, testimonialsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

router.get("/", async (_req, res) => {
  try {
    const testimonials = await db.select().from(testimonialsTable).where(eq(testimonialsTable.isActive, true));
    res.json({ testimonials });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.get("/all", authMiddleware, requireRole("admin"), async (_req, res) => {
  try {
    const testimonials = await db.select().from(testimonialsTable);
    res.json({ testimonials });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      role: z.string().optional().default(""),
      content: z.string().min(1),
      rating: z.number().int().min(1).max(5).optional().default(5),
      avatarUrl: z.string().optional(),
      isActive: z.boolean().optional().default(true),
    });
    const data = schema.parse(req.body);
    const [testimonial] = await db.insert(testimonialsTable).values({
      name: data.name,
      role: data.role,
      content: data.content,
      rating: data.rating,
      avatarUrl: data.avatarUrl || null,
      isActive: data.isActive,
    }).returning();
    res.status(201).json(testimonial);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().optional(),
      role: z.string().optional(),
      content: z.string().optional(),
      rating: z.number().int().min(1).max(5).optional(),
      avatarUrl: z.string().optional(),
      isActive: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const [testimonial] = await db.update(testimonialsTable).set(data).where(eq(testimonialsTable.id, parseInt(req.params.id))).returning();
    if (!testimonial) { res.status(404).json({ error: "not_found", message: "Testimonial not found" }); return; }
    res.json(testimonial);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    await db.delete(testimonialsTable).where(eq(testimonialsTable.id, parseInt(req.params.id)));
    res.json({ success: true, message: "Testimonial deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
