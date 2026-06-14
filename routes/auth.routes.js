import express from "express";
import {
  register,
  login,
  profile,
  updatePassword,
} from "../controllers/auth.controller.js";
import { protect } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, profile);
router.put("/update-password", protect, updatePassword);

export default router;
