import { Router } from "express";
import { db, ordersTable, orderItemsTable, productsTable, usersTable } from "@workspace/db";
import { eq, and, SQL } from "drizzle-orm";
import { authMiddleware, requireRole } from "../lib/auth.js";
import { z } from "zod";

const router = Router();

async function enrichOrders(orders: any[]) {
  return Promise.all(orders.map(async (order) => {
    const [customer] = order.customerId
      ? await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email })
          .from(usersTable).where(eq(usersTable.id, order.customerId)).limit(1)
      : [null];
    const items = await db.select().from(orderItemsTable).where(eq(orderItemsTable.orderId, order.id));
    const itemsWithProduct = await Promise.all(items.map(async (item) => {
      const [product] = item.productId
        ? await db.select({ id: productsTable.id, title: productsTable.title, imageUrl: productsTable.imageUrl })
            .from(productsTable).where(eq(productsTable.id, item.productId)).limit(1)
        : [null];
      return { ...item, product: product || null, name: product?.title || null };
    }));
    return { ...order, customer: customer || null, items: itemsWithProduct };
  }));
}

router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = (req as any).user;
    const { status } = req.query;

    const conditions: SQL[] = [];
    if (user.role === "customer") conditions.push(eq(ordersTable.customerId, user.id));
    if (status) conditions.push(eq(ordersTable.status, status as any));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const orders = whereClause
      ? await db.select().from(ordersTable).where(whereClause)
      : await db.select().from(ordersTable);

    const enriched = await enrichOrders(orders);
    res.json({ orders: enriched, total: enriched.length });
  } catch (err: any) {
    res.status(500).json({ error: "server_error", message: err.message });
  }
});

router.post("/", authMiddleware, requireRole("customer"), async (req, res) => {
  try {
    const schema = z.object({
      items: z.array(z.object({
        productId: z.number().int(),
        quantity: z.number().int().positive(),
      })).min(1),
      paymentMethod: z.enum(["gcash", "credit_card", "bank_transfer", "cash"]),
      shippingAddress: z.string().optional(),
    });
    const { items, paymentMethod, shippingAddress } = schema.parse(req.body);

    let totalAmount = 0;
    const productDetails: { product: any; quantity: number }[] = [];

    for (const item of items) {
      const [product] = await db.select().from(productsTable).where(eq(productsTable.id, item.productId)).limit(1);
      if (!product) {
        res.status(400).json({ error: "not_found", message: `Product ${item.productId} not found` });
        return;
      }
      if (product.stock < item.quantity) {
        res.status(400).json({ error: "out_of_stock", message: `Not enough stock for ${product.title}` });
        return;
      }
      totalAmount += parseFloat(product.price) * item.quantity;
      productDetails.push({ product, quantity: item.quantity });
    }

    const [order] = await db.insert(ordersTable).values({
      customerId: (req as any).user.id,
      paymentMethod: paymentMethod as any,
      totalAmount: String(totalAmount),
      shippingAddress: shippingAddress || null,
    }).returning();

    const orderItems = await Promise.all(productDetails.map(({ product, quantity }) =>
      db.insert(orderItemsTable).values({
        orderId: order.id,
        productId: product.id,
        quantity,
        price: product.price,
      }).returning().then(rows => rows[0])
    ));

    await Promise.all(productDetails.map(({ product, quantity }) =>
      db.update(productsTable).set({ stock: product.stock - quantity }).where(eq(productsTable.id, product.id))
    ));

    res.status(201).json({ ...order, items: orderItems });
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

router.get("/:id", authMiddleware, async (req, res) => {
  try {
    const id = parseInt(req.params.id);
    const [order] = await db.select().from(ordersTable).where(eq(ordersTable.id, id)).limit(1);
    if (!order) { res.status(404).json({ error: "not_found", message: "Order not found" }); return; }

    const user = (req as any).user;
    if (user.role === "customer" && order.customerId !== user.id) {
      res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
    }

    const [enriched] = await enrichOrders([order]);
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
      const [existing] = await db.select({ customerId: ordersTable.customerId }).from(ordersTable).where(eq(ordersTable.id, id)).limit(1);
      if (!existing || existing.customerId !== user.id) {
        res.status(403).json({ error: "forbidden", message: "Access denied" }); return;
      }
    }

    const schema = z.object({
      status: z.enum(["pending", "processing", "shipped", "delivered", "cancelled"]).optional(),
      paymentStatus: z.string().optional(),
      trackingNumber: z.string().optional(),
      paymentProofUrl: z.string().optional(),
      ocrResult: z.string().optional(),
    });
    const updates = schema.parse(req.body);
    const [order] = await db.update(ordersTable).set({ ...updates, updatedAt: new Date() }).where(eq(ordersTable.id, id)).returning();
    if (!order) { res.status(404).json({ error: "not_found", message: "Order not found" }); return; }
    res.json(order);
  } catch (err: any) {
    res.status(400).json({ error: "validation_error", message: err.message });
  }
});

export default router;
