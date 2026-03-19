import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware, requireRole, hashPassword } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

const safeUserFields = {
  id: usersTable.id,
  name: usersTable.name,
  email: usersTable.email,
  role: usersTable.role,
  avatarUrl: usersTable.avatarUrl,
  phone: usersTable.phone,
  isActive: usersTable.isActive,
  createdAt: usersTable.createdAt,
  updatedAt: usersTable.updatedAt,
};

// ── List users (admin only) ───────────────────────────────────────────────────
router.get("/", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const { role } = req.query;
    let query = db.select(safeUserFields).from(usersTable);
    const users = await (role ? query.where(eq(usersTable.role, role as any)) : query);
    res.json({ users, total: users.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

// ── Create technician account (admin only) ────────────────────────────────────
router.post("/technician", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(8),
      phone: z.string().optional(),
    });
    const { name, email, password, phone } = schema.parse(req.body);
    const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "conflict", message: "Email already registered" });
      return;
    }
    const hashed = await hashPassword(password);
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash: hashed,
      role: "technician",
      phone: phone || null,
    }).returning(safeUserFields);
    res.status(201).json(user);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Get single user ───────────────────────────────────────────────────────────
router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = (req as any).user;
    if (user.role !== "admin" && user.id !== id) {
      res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
    }
    const [found] = await db.select(safeUserFields).from(usersTable).where(eq(usersTable.id, id)).limit(1);
    if (!found) { res.status(404).json({ error: "not_found", message: "User not found" }); return; }
    res.json(found);
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

// ── Update user ───────────────────────────────────────────────────────────────
router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const currentUser = (req as any).user;
    if (currentUser.id !== id && currentUser.role !== "admin") {
      res.status(403).json({ error: "forbidden", message: "Cannot update other users" }); return;
    }
    const updateSchema = z.object({
      name: z.string().optional(),
      phone: z.string().optional(),
      avatarUrl: z.string().optional(),
      isActive: z.boolean().optional(),
      role: z.enum(["customer", "technician", "admin"]).optional(),
    });
    const updates = updateSchema.parse(req.body);
    // Only admins can change roles
    if (updates.role && currentUser.role !== "admin") {
      delete updates.role;
    }
    const [user] = await db.update(usersTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(usersTable.id, id))
      .returning(safeUserFields);
    if (!user) { res.status(404).json({ error: "not_found", message: "User not found" }); return; }
    res.json(user);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Delete user (admin only) ──────────────────────────────────────────────────
router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const currentUser = (req as any).user;
    if (currentUser.id === id) {
      res.status(400).json({ error: "bad_request", message: "Cannot delete your own account" }); return;
    }
    const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning({ id: usersTable.id });
    if (!deleted) { res.status(404).json({ error: "not_found", message: "User not found" }); return; }
    res.json({ success: true, message: "User deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
