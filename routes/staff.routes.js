import express from "express";
import {
  getStaff,
  getStaffById,
  createStaff,
  updateStaff,
  deactivateStaff,
} from "../controllers/staff.controller.js";
import { protect, restrictTo } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", protect, restrictTo("admin"), getStaff);
router.get("/:id", protect, restrictTo("admin"), getStaffById);
router.post("/", protect, restrictTo("admin"), createStaff);
router.put("/:id", protect, restrictTo("admin"), updateStaff);
router.delete("/:id", protect, restrictTo("admin"), deactivateStaff);

export default router;

