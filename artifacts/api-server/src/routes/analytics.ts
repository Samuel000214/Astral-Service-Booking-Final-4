import { Router } from "express";
import { db, usersTable, bookingsTable, ordersTable, servicesTable, productsTable } from "@workspace/db";
import { eq, sql } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";

const router = Router();

router.get("/overview", authMiddleware, requireRole("admin"), async (_req, res) => {
  try {
    const [users, bookings, orders, services, products] = await Promise.all([
      db.select().from(usersTable),
      db.select().from(bookingsTable),
      db.select().from(ordersTable),
      db.select().from(servicesTable),
      db.select().from(productsTable),
    ]);

    const totalRevenue = bookings
      .filter(b => b.paymentStatus === "paid")
      .reduce((sum, b) => sum + parseFloat(b.totalAmount as string || "0"), 0);

    const pendingBookings = bookings.filter(b => b.status === "pending").length;
    const pendingOrders = orders.filter(o => o.status === "pending").length;
    const activeServices = services.filter(s => s.isActive).length;

    const now = new Date();
    const revenueByMonth = Array.from({ length: 6 }, (_, i) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - i), 1);
      const month = date.toLocaleString("en-US", { month: "short", year: "2-digit" });
      const monthRevenue = bookings
        .filter(b => {
          const d = new Date(b.createdAt);
          return d.getFullYear() === date.getFullYear() && d.getMonth() === date.getMonth();
        })
        .reduce((sum, b) => sum + parseFloat(b.totalAmount as string || "0"), 0);
      return { month, revenue: monthRevenue };
    });

    const statusList = ["pending", "assigned", "in_progress", "completed", "cancelled"];
    const bookingsByStatus = statusList.map(status => ({
      status,
      count: bookings.filter(b => b.status === status).length,
    }));

    res.json({
      totalRevenue,
      totalBookings: bookings.length,
      totalOrders: orders.length,
      totalUsers: users.length,
      totalServices: services.length,
      totalProducts: products.length,
      activeServices,
      pendingBookings,
      pendingOrders,
      revenueByMonth,
      bookingsByStatus,
    });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

export default router;
