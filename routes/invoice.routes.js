import express from "express";
import {
  generateInvoice,
  getInvoices,
  getInvoiceById,
  markInvoicePaid,
} from "../controllers/invoice.controller.js";
import { protect, restrictTo } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post(
  "/generate/:bookingId",
  protect,
  restrictTo("admin", "staff"),
  generateInvoice,
);
router.get("/", protect, restrictTo("admin", "staff"), getInvoices);
router.get("/:id", protect, restrictTo("admin", "staff"), getInvoiceById);
router.put("/:id/pay", protect, restrictTo("admin", "staff"), markInvoicePaid);

export default router;
