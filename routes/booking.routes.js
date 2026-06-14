import express from "express";
import {
  getBookings,
  getBookingById,
  createBooking,
  updateBookingStatus,
  cancelBooking,
} from "../controllers/booking.controller.js";
import { protect, restrictTo } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", protect, restrictTo("admin", "staff"), getBookings);
router.get("/:id", protect, getBookingById);
router.post("/", protect, restrictTo("admin", "staff"), createBooking);
router.put(
  "/:id/status",
  protect,
  restrictTo("admin", "staff"),
  updateBookingStatus,
);
router.delete("/:id", protect, restrictTo("admin", "staff"), cancelBooking);

export default router;
