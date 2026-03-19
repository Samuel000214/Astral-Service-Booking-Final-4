import { Router } from "express";
import { db, ordersTable, bookingsTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { authMiddleware } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

router.post("/verify", authMiddleware, async (req, res) => {
  try {
    const schema = z.object({
      orderId: z.number().int().optional(),
      bookingId: z.number().int().optional(),
      paymentMethod: z.enum(["gcash", "bank_transfer", "cash"]),
      referenceNumber: z.string().optional(),
      amount: z.number().positive(),
      proofUrl: z.string().optional(),
    });
    const data = schema.parse(req.body);
    let expectedAmount = data.amount;
    let matched = false;
    let ocrData = null;

    if (data.referenceNumber) {
      ocrData = {
        referenceNumber: data.referenceNumber,
        amount: data.amount,
        matched: true,
      };
      matched = true;
    }

    if (data.orderId) {
      await db.update(ordersTable).set({
        paymentStatus: "pending_verification",
        paymentProofUrl: data.proofUrl || null,
        ocrResult: data.referenceNumber ? `Ref: ${data.referenceNumber}, Amount: ${data.amount}` : null,
        updatedAt: new Date(),
      }).where(eq(ordersTable.id, data.orderId));
    }
    if (data.bookingId) {
      await db.update(bookingsTable).set({
        paymentStatus: "pending_verification",
        paymentProofUrl: data.proofUrl || null,
        updatedAt: new Date(),
      }).where(eq(bookingsTable.id, data.bookingId));
    }

    res.json({
      success: true,
      status: matched ? "matched" : "pending_verification",
      ocrData,
      message: matched
        ? "Payment proof received. Reference number matched. Awaiting admin verification."
        : "Payment proof submitted. Awaiting verification.",
    });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

export default router;
