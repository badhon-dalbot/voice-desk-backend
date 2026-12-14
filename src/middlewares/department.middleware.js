import prisma from "../config/prisma.js";

export const authorizeDepartment = async (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: "Authentication required",
      });
    }

    if (req.user.role !== "OFFICER") {
      return res.status(403).json({
        success: false,
        message: "Only officers can access this resource",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        userId: req.user.userId,
      },
      select: {
        departmentId: true,
        isActive: true,
      },
    });

    if (!user || user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    if (user.departmentId === null) {
      return res.status(403).json({
        success: false,
        message: "No department assigned to this officer",
      });
    }

    req.user.departmentId = user.departmentId;

    next();
  } catch (error) {
    next(error);
  }
};