import express from "express";
import {
  getGuests,
  getGuestById,
  createGuest,
  updateGuest,
  deleteGuest,
} from "../controllers/guest.controller.js";
import { protect, restrictTo } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", protect, restrictTo("admin", "staff"), getGuests);
router.get("/:id", protect, restrictTo("admin", "staff"), getGuestById);
router.post("/", protect, restrictTo("admin", "staff"), createGuest);
router.put("/:id", protect, restrictTo("admin", "staff"), updateGuest);
router.delete("/:id", protect, restrictTo("admin"), deleteGuest);

export default router;
