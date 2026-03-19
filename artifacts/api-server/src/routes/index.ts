import { Router, type IRouter } from "express";
import healthRouter from "./health.js";
import authRouter from "./auth.js";
import usersRouter from "./users.js";
import categoriesRouter from "./categories.js";
import servicesRouter from "./services.js";
import bookingsRouter from "./bookings.js";
import productsRouter from "./products.js";
import ordersRouter from "./orders.js";
import chatRouter from "./chat.js";
import blogRouter from "./blog.js";
import testimonialsRouter from "./testimonials.js";
import paymentsRouter from "./payments.js";
import analyticsRouter from "./analytics.js";
import uploadsRouter from "./uploads.js";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/users", usersRouter);
router.use("/categories", categoriesRouter);
router.use("/services", servicesRouter);
router.use("/bookings", bookingsRouter);
router.use("/products", productsRouter);
router.use("/orders", ordersRouter);
router.use("/chat", chatRouter);
router.use("/blog", blogRouter);
router.use("/testimonials", testimonialsRouter);
router.use("/payments", paymentsRouter);
router.use("/analytics", analyticsRouter);
router.use("/uploads", uploadsRouter);

export default router;
