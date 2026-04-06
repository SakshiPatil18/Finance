const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const {
  createRecord,
  getRecords,
  updateRecord,
  deleteRecord
} = require("../controllers/recordController");

// Protected routes
router.post("/", authMiddleware, createRecord);
router.get("/", authMiddleware, getRecords);
router.put("/:id", authMiddleware, updateRecord);      // UPDATE record
router.delete("/:id", authMiddleware, deleteRecord);   // DELETE record
const { filterRecords, dashboardStats } = require("../controllers/recordController");
const roleMiddleware = require("../middleware/roleMiddleware");

// Only admin can create, update, delete
router.post("/", authMiddleware, roleMiddleware(["admin"]), createRecord);
router.put("/:id", authMiddleware, roleMiddleware(["admin"]), updateRecord);
router.delete("/:id", authMiddleware, roleMiddleware(["admin"]), deleteRecord);

// Viewer + Analyst + Admin can GET
router.get("/", authMiddleware, roleMiddleware(["viewer", "analyst", "admin"]), getRecords);

// Analyst + Admin can access filters & dashboard
router.get("/filter", authMiddleware, roleMiddleware(["analyst", "admin"]), filterRecords);
router.get("/dashboard", authMiddleware, roleMiddleware(["analyst", "admin"]), dashboardStats);
// Filter records
router.get("/filter", authMiddleware, filterRecords);

// Dashboard stats
router.get("/dashboard", authMiddleware, dashboardStats);
module.exports = router;