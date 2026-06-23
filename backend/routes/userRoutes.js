const express = require("express");
const { body } = require("express-validator");
const userController = require("../controllers/userController");
const validateRequest = require("../middleware/validateRequest");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();

router.get("/", authenticate("admin"), userController.getUsers);
router.get("/profile", authenticate(["user", "admin"]), userController.getProfile);
router.put(
  "/profile",
  authenticate(["user", "admin"]),
  [
    body("name").optional().trim().isLength({ min: 2 }).withMessage("Name must be at least 2 characters."),
    body("phone").optional({ checkFalsy: true }).isLength({ min: 7 }).withMessage("Phone number is too short.")
  ],
  validateRequest,
  userController.updateProfile
);
router.put("/:id", authenticate("admin"), userController.updateUser);
router.delete("/:id", authenticate("admin"), userController.deleteUser);

module.exports = router;
