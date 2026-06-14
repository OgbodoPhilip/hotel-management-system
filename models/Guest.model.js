import mongoose from "mongoose";

const guestSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
      trim: true,
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
      trim: true,
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      unique: true,
      lowercase: true,
    },
    phone: {
      type: String,
      required: [true, "Phone number is required"],
    },
    nationality: String,
    idType: {
      type: String,
      enum: ["passport", "national_id", "drivers_license"],
    },
    idNumber: String,
    address: {
      street: String,
      city: String,
      country: String,
    },
    preferences: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true },
);

export default mongoose.model("Guest", guestSchema);
