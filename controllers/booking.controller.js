import Booking from "../models/Booking.model.js";
import Room from "../models/Room.model.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

// @desc    Get all bookings
// @route   GET /api/bookings
// @access  Admin | Staff
export const getBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("guest", "firstName lastName email phone")
      .populate("room", "roomNumber type price")
      .populate("bookedBy", "name email")
      .sort({ createdAt: -1 });

    return successResponse(res, 200, "Bookings fetched successfully", bookings);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get single booking
// @route   GET /api/bookings/:id
// @access  Private
export const getBookingById = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("guest", "firstName lastName email phone")
      .populate("room", "roomNumber type price floor");

    if (!booking) return errorResponse(res, 404, "Booking not found");
    return successResponse(res, 200, "Booking fetched", booking);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Create booking
// @route   POST /api/bookings
// @access  Admin | Staff
export const createBooking = async (req, res) => {
  try {
    const { guest, room, checkIn, checkOut, specialRequests } = req.body;

    // Check room availability
    const roomDoc = await Room.findById(room);
    if (!roomDoc) return errorResponse(res, 404, "Room not found");
    if (roomDoc.status !== "available") {
      return errorResponse(res, 400, `Room is currently ${roomDoc.status}`);
    }

    // Check for conflicting bookings
    const conflict = await Booking.findOne({
      room,
      status: { $in: ["confirmed", "checked-in"] },
      $or: [
        { checkIn: { $lt: new Date(checkOut), $gte: new Date(checkIn) } },
        { checkOut: { $gt: new Date(checkIn), $lte: new Date(checkOut) } },
      ],
    });

    if (conflict) {
      return errorResponse(
        res,
        400,
        "Room is already booked for the selected dates",
      );
    }

    // Calculate nights and total
    const nights = Math.ceil(
      (new Date(checkOut) - new Date(checkIn)) / (1000 * 60 * 60 * 24),
    );
    const totalAmount = nights * roomDoc.price;

    const booking = await Booking.create({
      guest,
      room,
      checkIn,
      checkOut,
      numberOfNights: nights,
      totalAmount,
      specialRequests,
      bookedBy: req.user._id,
    });

    // Update room status to reserved
    await Room.findByIdAndUpdate(room, { status: "reserved" });

    return successResponse(res, 201, "Booking created successfully", booking);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Update booking status
// @route   PUT /api/bookings/:id/status
// @access  Admin | Staff
export const updateBookingStatus = async (req, res) => {
  try {
    const { status } = req.body;
    const booking = await Booking.findById(req.params.id);
    if (!booking) return errorResponse(res, 404, "Booking not found");

    booking.status = status;
    await booking.save();

    // Sync room status
    let roomStatus = "reserved";
    if (status === "checked-in") roomStatus = "occupied";
    if (status === "checked-out" || status === "cancelled")
      roomStatus = "available";

    await Room.findByIdAndUpdate(booking.room, { status: roomStatus });

    return successResponse(
      res,
      200,
      `Booking status updated to ${status}`,
      booking,
    );
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Cancel booking
// @route   DELETE /api/bookings/:id
// @access  Admin | Staff
export const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return errorResponse(res, 404, "Booking not found");

    booking.status = "cancelled";
    await booking.save();

    await Room.findByIdAndUpdate(booking.room, { status: "available" });

    return successResponse(res, 200, "Booking cancelled successfully");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
