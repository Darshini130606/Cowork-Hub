const express = require("express");
const { body, param } = require("express-validator");
const workspaceController = require("../controllers/workspaceController");
const validateRequest = require("../middleware/validateRequest");
const { authenticate } = require("../middleware/authMiddleware");

const router = express.Router();
const workspaceTypes = ["Hot Desk", "Dedicated Desk", "Meeting Room", "Private Cabin"];
const statuses = ["Available", "Unavailable", "Maintenance"];

router.get("/", workspaceController.getWorkspaces);
router.get("/:id", param("id").isInt().withMessage("Workspace id must be numeric."), validateRequest, workspaceController.getWorkspace);
router.post(
  "/",
  authenticate("admin"),
  [
    body("workspace_name").trim().isLength({ min: 2 }).withMessage("Workspace name is required."),
    body("workspace_type").isIn(workspaceTypes).withMessage("Invalid workspace type."),
    body("capacity").isInt({ min: 1 }).withMessage("Capacity must be at least 1."),
    body("price_per_day").isFloat({ min: 0 }).withMessage("Price must be a positive number."),
    body("availability_status").optional().isIn(statuses).withMessage("Invalid availability status.")
  ],
  validateRequest,
  workspaceController.createWorkspace
);
router.put("/:id", authenticate("admin"), workspaceController.updateWorkspace);
router.delete("/:id", authenticate("admin"), workspaceController.deleteWorkspace);

module.exports = router;
