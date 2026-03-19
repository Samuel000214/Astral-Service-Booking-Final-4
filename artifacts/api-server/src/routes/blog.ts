import { Router } from "express";
import { db, blogPostsTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

function slugify(text: string): string {
  return text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") + "-" + Date.now();
}

router.get("/", async (req, res) => {
  try {
    const { published } = req.query;
    const posts = published === "false"
      ? await db.select().from(blogPostsTable)
      : await db.select().from(blogPostsTable).where(eq(blogPostsTable.isPublished, true));
    res.json({ posts, total: posts.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      title: z.string().min(1),
      excerpt: z.string().optional(),
      content: z.string().min(1),
      imageUrl: z.string().optional(),
      category: z.string().optional(),
      isPublished: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const [post] = await db.insert(blogPostsTable).values({
      ...data,
      slug: slugify(data.title),
      authorId: (req as any).user.id,
    }).returning();
    res.status(201).json(post);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const [post] = await db.select().from(blogPostsTable).where(eq(blogPostsTable.id, parseInt(req.params.id))).limit(1);
    if (!post) { res.status(404).json({ error: "not_found", message: "Post not found" }); return; }
    res.json(post);
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      title: z.string().optional(),
      excerpt: z.string().optional(),
      content: z.string().optional(),
      imageUrl: z.string().optional(),
      category: z.string().optional(),
      isPublished: z.boolean().optional(),
    });
    const data = schema.parse(req.body);
    const [post] = await db.update(blogPostsTable)
      .set({ ...data, updatedAt: new Date() })
      .where(eq(blogPostsTable.id, parseInt(req.params.id)))
      .returning();
    if (!post) { res.status(404).json({ error: "not_found", message: "Post not found" }); return; }
    res.json(post);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    await db.delete(blogPostsTable).where(eq(blogPostsTable.id, parseInt(req.params.id)));
    res.json({ success: true, message: "Post deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
