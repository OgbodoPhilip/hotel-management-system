import Staff from "../models/Staff.model.js";
import User from "../models/User.model.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

// @desc    Get all staff
// @route   GET /api/staff
// @access  Admin
export const getStaff = async (req, res) => {
  try {
    const staff = await Staff.find().populate("user", "name email role");
    return successResponse(res, 200, "Staff fetched successfully", staff);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get single staff
// @route   GET /api/staff/:id
// @access  Admin
export const getStaffById = async (req, res) => {
  try {
    const staff = await Staff.findById(req.params.id).populate(
      "user",
      "name email",
    );
    if (!staff) return errorResponse(res, 404, "Staff not found");
    return successResponse(res, 200, "Staff fetched", staff);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Create staff (also creates a user account)
// @route   POST /api/staff
// @access  Admin
export const createStaff = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      department,
      position,
      phone,
      salary,
      shift,
      employeeId,
    } = req.body;

    let user = await User.findOne({ email });
    if (!user) {
      user = await User.create({ name, email, password, role: "staff" });
    }

    const existingStaff = await Staff.findOne({ employeeId });
    if (existingStaff)
      return errorResponse(res, 400, "Employee ID already exists");

    const staff = await Staff.create({
      user: user._id,
      employeeId,
      department,
      position,
      phone,
      salary,
      shift,
    });

    return successResponse(res, 201, "Staff created successfully", staff);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Update staff
// @route   PUT /api/staff/:id
// @access  Admin
export const updateStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!staff) return errorResponse(res, 404, "Staff not found");
    return successResponse(res, 200, "Staff updated successfully", staff);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Deactivate staff
// @route   DELETE /api/staff/:id
// @access  Admin
export const deactivateStaff = async (req, res) => {
  try {
    const staff = await Staff.findByIdAndUpdate(
      req.params.id,
      { isActive: false },
      { new: true },
    );
    if (!staff) return errorResponse(res, 404, "Staff not found");
    return successResponse(res, 200, "Staff deactivated successfully");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
