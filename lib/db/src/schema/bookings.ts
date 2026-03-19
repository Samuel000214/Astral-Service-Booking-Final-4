import { pgTable, serial, text, boolean, timestamp, numeric, integer, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";
import { servicesTable } from "./services";

export const bookingStatusEnum = pgEnum("booking_status", ["pending", "assigned", "in_progress", "completed", "cancelled"]);
export const paymentStatusEnum = pgEnum("payment_status", ["unpaid", "pending_verification", "paid"]);

export const bookingsTable = pgTable("bookings", {
  id: serial("id").primaryKey(),
  customerId: integer("customer_id").notNull().references(() => usersTable.id),
  technicianId: integer("technician_id").references(() => usersTable.id),
  serviceId: integer("service_id").references(() => servicesTable.id),
  title: text("title").notNull(),
  description: text("description"),
  status: bookingStatusEnum("status").notNull().default("pending"),
  scheduledAt: timestamp("scheduled_at"),
  completedAt: timestamp("completed_at"),
  totalAmount: numeric("total_amount", { precision: 10, scale: 2 }),
  paymentStatus: paymentStatusEnum("payment_status").notNull().default("unpaid"),
  address: text("address"),
  notes: text("notes"),
  paymentProofUrl: text("payment_proof_url"),
  createdAt: timestamp("created_at").notNull().defaultNow(),
  updatedAt: timestamp("updated_at").notNull().defaultNow(),
});

export const insertBookingSchema = createInsertSchema(bookingsTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertBooking = z.infer<typeof insertBookingSchema>;
export type Booking = typeof bookingsTable.$inferSelect;
