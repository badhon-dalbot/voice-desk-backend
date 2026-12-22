import { Router } from "express";
import { ROLES } from "../constants/roles.js";
import {
  createComplaint,
  getComplaintDetails,
  getComplaintStatusHistory,
  getMyComplaints,
  updateComplaintStatus,
} from "../controllers/complaint.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorizeDepartment } from "../middlewares/department.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import upload from "../middlewares/upload.middleware.js";

const router = Router();

router.post(
  "/",
  authenticate,
  authorize(ROLES.CITIZEN),
  upload.array("images", 5),
  createComplaint,
);

router.get(
  "/my-complaints",
  authenticate,
  authorize(ROLES.CITIZEN),
  getMyComplaints,
);

router.get(
  "/:complaintId/history",
  authenticate,
  authorize(ROLES.CITIZEN),
  getComplaintStatusHistory,
);

router.patch(
  "/:complaintId/status",
  authenticate,
  authorize(ROLES.OFFICER),
  authorizeDepartment,
  updateComplaintStatus,
);

router.get(
  "/:complaintId",
  authenticate,
  authorize(ROLES.CITIZEN),
  getComplaintDetails,
);

export default router;
