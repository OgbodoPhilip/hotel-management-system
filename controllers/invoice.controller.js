import Invoice from "../models/Involve.model.js";
import Booking from "../models/Booking.model.js";
import { generateInvoiceNumber } from "../utils/generateInvoiceNumber.js";
import { successResponse, errorResponse } from "../utils/apiResponse.js";

// @desc    Generate invoice from booking
// @route   POST /api/invoices/generate/:bookingId
// @access  Admin | Staff
export const generateInvoice = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.bookingId)
      .populate("room", "roomNumber type price")
      .populate("guest", "firstName lastName email");

    if (!booking) return errorResponse(res, 404, "Booking not found");

    const existing = await Invoice.findOne({ booking: booking._id });
    if (existing)
      return errorResponse(
        res,
        400,
        "Invoice already generated for this booking",
      );

    const { discount = 0, taxRate = 0.075 } = req.body;

    const roomCharge = booking.totalAmount;
    const tax = parseFloat((roomCharge * taxRate).toFixed(2));
    const subTotal = roomCharge;
    const total = parseFloat((subTotal + tax - discount).toFixed(2));

    const invoice = await Invoice.create({
      invoiceNumber: generateInvoiceNumber(),
      booking: booking._id,
      guest: booking.guest._id,
      items: [
        {
          description: `Room ${booking.room.roomNumber} (${booking.room.type}) - ${booking.numberOfNights} night(s)`,
          quantity: booking.numberOfNights,
          unitPrice: booking.room.price,
          total: roomCharge,
        },
      ],
      subTotal,
      tax,
      discount,
      totalAmount: total,
      dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    });

    return successResponse(res, 201, "Invoice generated successfully", invoice);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get all invoices
// @route   GET /api/invoices
// @access  Admin | Staff
export const getInvoices = async (req, res) => {
  try {
    const invoices = await Invoice.find()
      .populate("guest", "firstName lastName email")
      .populate("booking", "checkIn checkOut numberOfNights")
      .sort({ createdAt: -1 });

    return successResponse(res, 200, "Invoices fetched", invoices);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Get single invoice
// @route   GET /api/invoices/:id
// @access  Admin | Staff
export const getInvoiceById = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id)
      .populate("guest", "firstName lastName email phone")
      .populate({
        path: "booking",
        populate: { path: "room", select: "roomNumber type" },
      });

    if (!invoice) return errorResponse(res, 404, "Invoice not found");
    return successResponse(res, 200, "Invoice fetched", invoice);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};

// @desc    Mark invoice as paid
// @route   PUT /api/invoices/:id/pay
// @access  Admin | Staff
export const markInvoicePaid = async (req, res) => {
  try {
    const invoice = await Invoice.findById(req.params.id);
    if (!invoice) return errorResponse(res, 404, "Invoice not found");

    invoice.status = "paid";
    invoice.paidAt = new Date();
    await invoice.save();

    await Booking.findByIdAndUpdate(invoice.booking, { paymentStatus: "paid" });

    return successResponse(res, 200, "Invoice marked as paid", invoice);
  } catch (err) {
    return errorResponse(res, 500, err.message);
  }
};
