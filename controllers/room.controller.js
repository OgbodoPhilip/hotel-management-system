import Room from "../models/Room.model.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Private
export const getRooms = async (req, res) => {
  try {
    const { status, type, minPrice, maxPrice } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (type) filter.type = type;
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = Number(minPrice);
      if (maxPrice) filter.price.$lte = Number(maxPrice);
    }

    const rooms = await Room.find(filter).sort({ roomNumber: 1 });
    return successResponse(res, 200, "Rooms fetched successfully", rooms);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get single room
// @route   GET /api/rooms/:id
// @access  Private
export const getRoomById = async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) return errorResponse(res, 404, "Room not found");
    return successResponse(res, 200, "Room fetched", room);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Create room
// @route   POST /api/rooms
// @access  Admin
export const createRoom = async (req, res) => {
  try {
    const exists = await Room.findOne({ roomNumber: req.body.roomNumber });
    if (exists) return errorResponse(res, 400, "Room number already exists");

    const room = await Room.create(req.body);
    return successResponse(res, 201, "Room created successfully", room);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Admin
export const updateRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!room) return errorResponse(res, 404, "Room not found");
    return successResponse(res, 200, "Room updated successfully", room);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Admin
export const deleteRoom = async (req, res) => {
  try {
    const room = await Room.findByIdAndDelete(req.params.id);
    if (!room) return errorResponse(res, 404, "Room not found");
    return successResponse(res, 200, "Room deleted successfully");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get available rooms
// @route   GET /api/rooms/available
// @access  Private
export const getAvailableRooms = async (req, res) => {
  try {
    const rooms = await Room.find({ status: "available" });
    return successResponse(res, 200, "Available rooms fetched", rooms);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
