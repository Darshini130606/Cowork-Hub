const Booking = require("../models/Booking");

exports.createBooking = async (req, res, next) => {
  try {
    const booking = await Booking.create({
      user_id: req.auth.id,
      workspace_id: req.body.workspace_id,
      booking_date: req.body.booking_date,
      start_time: req.body.start_time,
      end_time: req.body.end_time
    });
    res.status(201).json({ message: "Booking request created successfully.", booking });
  } catch (error) {
    next(error);
  }
};

exports.getMyBookings = async (req, res, next) => {
  try {
    const result = await Booking.getAll({ ...req.query, userId: req.auth.id });
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.getAllBookings = async (req, res, next) => {
  try {
    const result = await Booking.getAll(req.query);
    res.json(result);
  } catch (error) {
    next(error);
  }
};

exports.updateBookingStatus = async (req, res, next) => {
  try {
    const booking = await Booking.updateStatus(req.params.id, req.body.booking_status);
    if (!booking) return res.status(404).json({ message: "Booking not found." });
    res.json({ message: "Booking status updated successfully.", booking });
  } catch (error) {
    next(error);
  }
};

exports.cancelMyBooking = async (req, res, next) => {
  try {
    const booking = await Booking.cancelForUser(req.params.id, req.auth.id);
    if (!booking) return res.status(404).json({ message: "Booking not found or already cancelled." });
    res.json({ message: "Booking cancelled successfully.", booking });
  } catch (error) {
    next(error);
  }
};
