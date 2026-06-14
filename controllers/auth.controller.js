import User from "../models/User.model.js";
import Staff from "../models/Staff.model.js";
import generateToken from "../utils/generateToken.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

export const register = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role,
      employeeId,
      department,
      position,
      phone,
      salary,
      shift,
    } = req.body;

    const userExists = await User.findOne({ email });
    if (userExists) return errorResponse(res, 400, "Email already registered");

    const user = await User.create({ name, email, password, role });

    // ✅ Auto-create staff profile if role is staff
    if (role === "staff") {
      await Staff.create({
        user: user._id,
        employeeId: employeeId || `EMP-${Date.now()}`,
        department: department || "reception",
        position: position || "Staff",
        phone: phone || "N/A",
        salary: salary || 0,
        shift: shift || "morning",
      });
    }

    const token = generateToken(user._id);

    return successResponse(res, 201, "User registered successfully", {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return errorResponse(res, 400, "Please provide email and password");
    }

    const user = await User.findOne({ email }).select("+password");
    if (!user || !(await user.comparePassword(password))) {
      return errorResponse(res, 401, "Invalid email or password");
    }

    const token = generateToken(user._id);

    return successResponse(res, 200, "Login successful", {
      _id: user._id,
      name: user.name,
      email: user.email,
      role: user.role,
      token,
    });
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get logged-in user profile
// @route   GET /api/auth/me
// @access  Private
export const profile = async (req, res) => {
  try {
    const user = await User.findById(req.user._id);
    return successResponse(res, 200, "User profile fetched", user);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
export const updatePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select("+password");

    if (!(await user.comparePassword(currentPassword))) {
      return errorResponse(res, 401, "Current password is incorrect");
    }

    user.password = newPassword;
    await user.save();

    return successResponse(res, 200, "Password updated successfully");
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
