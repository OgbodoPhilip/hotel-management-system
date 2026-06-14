import Guest from "../models/Guest.model.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

// @desc    Get all guests
// @route   GET /api/guests
// @access  Admin | Staff
export const getGuests = async (req, res) => {
  try {
    const guests = await Guest.find().populate("user", "name email role");
    return successResponse(res, 200, "Guests fetched successfully", {
      count: guests.length,
      guests,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get single guest
// @route   GET /api/guests/:id
// @access  Admin | Staff
export const getGuestById = async (req, res) => {
  try {
    const guest = await Guest.findById(req.params.id).populate(
      "user",
      "name email",
    );
    if (!guest) return errorResponse(res, 404, "Guest not found");
    return successResponse(res, 200, "Guest fetched", guest);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Create guest
// @route   POST /api/guests
// @access  Admin | Staff
export const createGuest = async (req, res) => {
  try {
    const exists = await Guest.findOne({ email: req.body.email });
    if (exists)
      return errorResponse(res, 400, "Guest with this email already exists");

    const guest = await Guest.create(req.body);
    return successResponse(res, 201, "Guest created successfully", guest);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Update guest
// @route   PUT /api/guests/:id
// @access  Admin | Staff
export const updateGuest = async (req, res) => {
  try {
    const guest = await Guest.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!guest) return errorResponse(res, 404, "Guest not found");
    return successResponse(res, 200, "Guest updated successfully", guest);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Delete guest
// @route   DELETE /api/guests/:id
// @access  Admin
export const deleteGuest = async (req, res) => {
  try {
    const guest = await Guest.findByIdAndDelete(req.params.id);
    if (!guest) return errorResponse(res, 404, "Guest not found");
    return successResponse(res, 200, "Guest deleted successfully");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
