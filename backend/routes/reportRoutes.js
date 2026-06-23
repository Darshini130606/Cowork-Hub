const express = require("express");
const reportController = require("../controllers/reportController");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/dashboard", authenticate("admin"), reportController.dashboard);
router.get("/daily", authenticate("admin"), reportController.daily);
router.get("/monthly", authenticate("admin"), reportController.monthly);
router.get("/bookings", authenticate("admin"), reportController.booking);
router.get("/revenue", authenticate("admin"), reportController.revenue);

module.exports = router;
