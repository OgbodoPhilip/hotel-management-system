import "dotenv/config";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import mongoose from "mongoose";

// --- Route Imports ---
import authRoutes from "./routes/auth.routes.js";
import roomRoutes from "./routes/room.routes.js";
import guestRoutes from "./routes/guest.routes.js";
import bookingRoutes from "./routes/booking.routes.js";
import invoiceRoutes from "./routes/invoice.routes.js";
import staffRoutes from "./routes/staff.routes.js";
import { errorHandler } from "./middlewares/error.middleware.js";

const app = express();
const PORT = process.env.PORT || 5000;

// --- Middlewares ---
app.use(cors());
app.use(helmet());
app.use(morgan("dev"));
app.use(express.json());

// --- DB Connection ---
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI);
    console.log(`✅ MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error(`❌ MongoDB Error: ${error.message}`);
    process.exit(1);
  }
};

// --- Base Route ---
app.get("/", (req, res) => {
  res.json({ message: "🏨 Hotel Management API is running" });
});

// --- API Routes ---
app.use("/api/auth", authRoutes);
app.use("/api/rooms", roomRoutes);
app.use("/api/guests", guestRoutes);
app.use("/api/bookings", bookingRoutes);
app.use("/api/invoices", invoiceRoutes);
app.use("/api/staffs", staffRoutes);

// --- Error Handler ---
app.use(errorHandler);

// --- Start Server ---
connectDB();

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
});
