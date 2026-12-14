import { Router } from "express";

import { createStaffUser } from "../controllers/admin.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";
import { authorize } from "../middlewares/role.middleware.js";
import { ROLES } from "../constants/roles.js";

const router = Router();

router.post(
  "/users",
  authenticate,
  authorize(ROLES.ADMIN),
  createStaffUser
);

export default router;