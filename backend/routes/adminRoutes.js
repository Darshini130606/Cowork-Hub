const express = require("express");
const { body } = require("express-validator");
const authController = require("../controllers/authController");
const reportController = require("../controllers/reportController");
const validateRequest = require("../middleware/validateRequest");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.post(
  "/login",
  [
    body("email").isEmail().withMessage("A valid email is required."),
    body("password").notEmpty().withMessage("Password is required.")
  ],
  validateRequest,
  authController.adminLogin
);

router.get("/dashboard", authenticate("admin"), reportController.dashboard);

module.exports = router;
