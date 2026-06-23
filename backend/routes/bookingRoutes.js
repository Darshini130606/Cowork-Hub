const express = require("express");
const { body } = require("express-validator");
const bookingController = require("../controllers/bookingController");
const validateRequest = require("../middleware/validateRequest");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
const statuses = ["Pending", "Approved", "Cancelled"];

router.post(
  "/",
  authenticate("user"),
  [
    body("workspace_id").isInt({ min: 1 }).withMessage("Workspace is required."),
    body("booking_date").isISO8601().withMessage("A valid booking date is required."),
    body("start_time").matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/).withMessage("Start time must be valid."),
    body("end_time").matches(/^([01]\d|2[0-3]):[0-5]\d(:[0-5]\d)?$/).withMessage("End time must be valid.")
  ],
  validateRequest,
  bookingController.createBooking
);
router.get("/my", authenticate("user"), bookingController.getMyBookings);
router.get("/", authenticate("admin"), bookingController.getAllBookings);
router.patch(
  "/:id/status",
  authenticate("admin"),
  [body("booking_status").isIn(statuses).withMessage("Invalid booking status.")],
  validateRequest,
  bookingController.updateBookingStatus
);
router.patch("/:id/cancel", authenticate("user"), bookingController.cancelMyBooking);

module.exports = router;
