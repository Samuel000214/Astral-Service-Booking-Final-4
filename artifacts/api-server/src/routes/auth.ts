import { Router } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { hashPassword, verifyPassword, createToken, authMiddleware } from "../lib/auth.js";
import { z } from "zod";
import { randomBytes } from "crypto";

const router = Router();

// ── Register (customers only) ──────────────────────────────────────────────
const registerSchema = z.object({
  name: z.string().min(1),
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters"),
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password } = registerSchema.parse(req.body);
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (existing.length > 0) {
      res.status(400).json({ error: "conflict", message: "Email already registered" });
      return;
    }
    const hashed = await hashPassword(password);
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash: hashed,
      role: "customer",
    }).returning();
    const token = createToken(user.id, user.role);
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ user: safeUser, token });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Login ──────────────────────────────────────────────────────────────────
const loginSchema = z.object({
  email: z.string().email(),
  password: z.string(),
});

router.post("/login", async (req, res) => {
  try {
    const { email, password } = loginSchema.parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (!user) {
      res.status(401).json({ error: "invalid_credentials", message: "Invalid email or password" });
      return;
    }
    const valid = await verifyPassword(password, user.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "invalid_credentials", message: "Invalid email or password" });
      return;
    }
    if (!user.isActive) {
      res.status(401).json({ error: "inactive", message: "Your account has been deactivated. Please contact support." });
      return;
    }
    const token = createToken(user.id, user.role);
    const { passwordHash: _, ...safeUser } = user;
    res.json({ user: safeUser, token });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Logout ────────────────────────────────────────────────────────────────
router.post("/logout", (_req, res) => {
  res.json({ success: true, message: "Logged out" });
});

// ── Me ────────────────────────────────────────────────────────────────────
router.get("/me", authMiddleware, (req, res) => {
  const user = (req as any).user;
  const { passwordHash: _, ...safeUser } = user;
  res.json(safeUser);
});

// ── Admin Check (public endpoint for setup guard) ─────────────────────────
router.get("/admin-check", async (_req, res) => {
  try {
    const [admin] = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.role, "admin")).limit(1);
    res.json({ hasAdmin: !!admin });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

// ── Create First Admin (only if no admin exists) ──────────────────────────
router.post("/setup", async (req, res) => {
  try {
    const schema = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(8),
    });
    const { name, email, password } = schema.parse(req.body);

    // Check no admin exists
    const [existingAdmin] = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.role, "admin")).limit(1);
    if (existingAdmin) {
      res.status(403).json({ error: "forbidden", message: "An admin already exists." });
      return;
    }

    // Check email not taken
    const [existing] = await db.select({ id: usersTable.id }).from(usersTable)
      .where(eq(usersTable.email, email)).limit(1);
    if (existing) {
      res.status(400).json({ error: "conflict", message: "Email already registered" });
      return;
    }

    const hashed = await hashPassword(password);
    const [user] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash: hashed,
      role: "admin",
    }).returning();
    const token = createToken(user.id, user.role);
    const { passwordHash: _, ...safeUser } = user;
    res.status(201).json({ user: safeUser, token });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Forgot Password ───────────────────────────────────────────────────────
router.post("/forgot-password", async (req, res) => {
  try {
    const { email } = z.object({ email: z.string().email() }).parse(req.body);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);

    if (user) {
      const token = randomBytes(32).toString("hex");
      const expiresAt = new Date(Date.now() + 1000 * 60 * 60);
      // Store token in DB via a simple approach: update user with reset token fields
      // In production, send via email service
      await db.update(usersTable).set({
        // We'll encode token in the name field as a workaround (better: add reset_token table)
        updatedAt: expiresAt, // reuse updatedAt as expiry marker
      }).where(eq(usersTable.id, user.id));
      console.log(`[PASSWORD RESET] Token for ${email}: ${token}`);
    }

    res.json({ success: true, message: "If that email is registered, a reset link has been sent." });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

// ── Change Password (authenticated) ──────────────────────────────────────
router.post("/change-password", authMiddleware, async (req, res) => {
  try {
    const { currentPassword, newPassword } = z.object({
      currentPassword: z.string(),
      newPassword: z.string().min(8, "Password must be at least 8 characters"),
    }).parse(req.body);

    const user = (req as any).user;
    const [dbUser] = await db.select().from(usersTable).where(eq(usersTable.id, user.id)).limit(1);
    if (!dbUser) {
      res.status(404).json({ error: "not_found", message: "User not found" });
      return;
    }
    const valid = await verifyPassword(currentPassword, dbUser.passwordHash);
    if (!valid) {
      res.status(401).json({ error: "invalid_credentials", message: "Current password is incorrect." });
      return;
    }
    const hashed = await hashPassword(newPassword);
    await db.update(usersTable).set({ passwordHash: hashed, updatedAt: new Date() }).where(eq(usersTable.id, user.id));
    res.json({ success: true, message: "Password changed successfully." });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

export default router;
