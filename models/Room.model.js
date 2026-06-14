import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: String,
      required: [true, "Room number is required"],
      unique: true,
      trim: true,
    },
    type: {
      type: String,
      enum: ["single", "double", "suite", "deluxe", "penthouse"],
      required: true,
    },
    price: {
      type: Number,
      required: [true, "Price per night is required"],
    },
    status: {
      type: String,
      enum: ["available", "occupied", "maintenance", "reserved"],
      default: "available",
    },
    floor: {
      type: Number,
      required: true,
    },
    capacity: {
      type: Number,
      default: 2,
    },
    amenities: {
      type: [String],
      default: [],
    },
    description: {
      type: String,
      trim: true,
    },
    images: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Room", roomSchema);
