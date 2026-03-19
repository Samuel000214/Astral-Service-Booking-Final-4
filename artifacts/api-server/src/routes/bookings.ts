import { Router } from "express";
import { db, bookingsTable, usersTable, servicesTable } from "@workspace/db";
import { eq, and, or, SQL } from "drizzle-orm";
import { alias } from "drizzle-orm/pg-core";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

const customerAlias = alias(usersTable, "customer");
const technicianAlias = alias(usersTable, "technician");

async function enrichBookings(rawBookings: any[]) {
  return Promise.all(rawBookings.map(async (booking) => {
    const [customer] = booking.customerId
      ? await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
          .from(usersTable).where(eq(usersTable.id, booking.customerId)).limit(1)
      : [null];
    const [service] = booking.serviceId
      ? await db.select({ id: servicesTable.id, title: servicesTable.title, category: servicesTable.category })
          .from(servicesTable).where(eq(servicesTable.id, booking.serviceId)).limit(1)
      : [null];
    const [technician] = booking.technicianId
      ? await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
          .from(usersTable).where(eq(usersTable.id, booking.technicianId)).limit(1)
      : [null];
    return { ...booking, customer: customer || null, service: service || null, technician: technician || null };
  }));
}

router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = (req as any).user;
    const { status, customerId, technicianId } = req.query;

    const conditions: SQL[] = [];

    if (user.role === "customer") {
      conditions.push(eq(bookingsTable.customerId, user.id));
    }
    if (status) conditions.push(eq(bookingsTable.status, status as any));
    if (customerId) conditions.push(eq(bookingsTable.customerId, parseInt(customerId as string)));
    if (technicianId) conditions.push(eq(bookingsTable.technicianId, parseInt(technicianId as string)));

    let bookings;
    if (user.role === "technician") {
      const whereClause = conditions.length > 0
        ? and(or(eq(bookingsTable.technicianId, user.id), eq(bookingsTable.status, "pending")), ...conditions)
        : or(eq(bookingsTable.technicianId, user.id), eq(bookingsTable.status, "pending"));
      bookings = await db.select().from(bookingsTable).where(whereClause);
    } else {
      const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
      bookings = whereClause
        ? await db.select().from(bookingsTable).where(whereClause)
        : await db.select().from(bookingsTable);
    }

    const enriched = await enrichBookings(bookings);
    res.json({ bookings: enriched, total: enriched.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("customer"), async (req, res) => {
  try {
    const schema = z.object({
      serviceId: z.number().int().optional().nullable(),
      title: z.string().min(1),
      description: z.string().optional(),
      scheduledAt: z.string().optional(),
      address: z.string().optional(),
      notes: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const [booking] = await db.insert(bookingsTable).values({
      customerId: (req as any).user.id,
      serviceId: data.serviceId ?? null,
      title: data.title,
      description: data.description || null,
      scheduledAt: data.scheduledAt ? new Date(data.scheduledAt) : null,
      address: data.address || null,
      notes: data.notes || null,
    }).returning();
    res.status(201).json(booking);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [booking] = await db.select().from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
    if (!booking) { res.status(404).json({ error: "not_found", message: "Booking not found" }); return; }

    const user = (req as any).user;
    if (user.role === "customer" && booking.customerId !== user.id) {
      res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
    }
    if (user.role === "technician" && booking.technicianId !== user.id) {
      res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
    }

    const [enriched] = await enrichBookings([booking]);
    res.json(enriched);
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.patch("/:id", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const user = (req as any).user;

    if (user.role === "customer") {
      const [existing] = await db.select({ customerId: bookingsTable.customerId }).from(bookingsTable).where(eq(bookingsTable.id, id)).limit(1);
      if (!existing || existing.customerId !== user.id) {
        res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
      }
    }

    const schema = z.object({
      status: z.enum(["pending", "assigned", "in_progress", "completed", "cancelled"]).optional(),
      technicianId: z.number().optional().nullable(),
      scheduledAt: z.string().optional(),
      totalAmount: z.number().optional(),
      paymentStatus: z.enum(["unpaid", "pending_verification", "paid"]).optional(),
      notes: z.string().optional(),
      paymentProofUrl: z.string().optional(),
    });
    const data = schema.parse(req.body);
    const updates: any = { updatedAt: new Date() };
    if (data.status !== undefined) updates.status = data.status;
    if (data.technicianId !== undefined) updates.technicianId = data.technicianId;
    if (data.scheduledAt !== undefined) updates.scheduledAt = new Date(data.scheduledAt);
    if (data.totalAmount !== undefined) updates.totalAmount = String(data.totalAmount);
    if (data.paymentStatus !== undefined) updates.paymentStatus = data.paymentStatus;
    if (data.notes !== undefined) updates.notes = data.notes;
    if (data.paymentProofUrl !== undefined) updates.paymentProofUrl = data.paymentProofUrl;
    if (data.status === "completed") updates.completedAt = new Date();

    const [booking] = await db.update(bookingsTable).set(updates).where(eq(bookingsTable.id, id)).returning();
    if (!booking) { res.status(404).json({ error: "not_found", message: "Booking not found" }); return; }
    res.json(booking);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.delete("/:id", authMiddleware, requireRole("admin"), async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    await db.delete(bookingsTable).where(eq(bookingsTable.id, id));
    res.json({ success: true, message: "Booking deleted" });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
