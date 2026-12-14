import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import {
  createComplaint,
  getMyComplaints,
} from "../controllers/complaint.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";

const router = Router();

console.log("Complaint routes loaded");

router.get(
  "/my-complaints",
  authenticate,
  authorize(ROLES.CITIZEN),
  getMyComplaints,
);

router.post("/", authenticate, authorize(ROLES.CITIZEN), createComplaint);
router.get("test-router", (req, res) => {
  res.json({
    success: true,
    message: "Complaint router is working",
  });
});

console.log(
  "Registered complaint routes:",
  router.stack.map((layer) => ({
    path: layer.route?.path,
    methods: layer.route?.methods,
  })),
);
export default router;
