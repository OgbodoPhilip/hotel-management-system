import express from "express";
import {
  getRooms,
  getRoomById,
  createRoom,
  updateRoom,
  deleteRoom,
  getAvailableRooms,
} from "../controllers/room.controller.js";
import { protect, restrictTo } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/available", protect, getAvailableRooms);
router.get("/", protect, getRooms);
router.get("/:id", protect, getRoomById);
router.post("/", protect, restrictTo("admin"), createRoom);
router.put("/:id", protect, restrictTo("admin"), updateRoom);
router.delete("/:id", protect, restrictTo("admin"), deleteRoom);

export default router;
