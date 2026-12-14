import prisma from "../config/prisma.js";
import { hashPassword } from "../utils/password.util.js";

export const createStaffUser = async (req, res, next) => {
  try {
    const {
      fullName,
      email,
      password,
      phone,
      role,
      departmentId,
    } = req.body;


    if (
      typeof fullName !== "string" ||
      typeof email !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !email.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required",
      });
    }


    const allowedRoles = ["OPERATOR", "OFFICER"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        success: false,
        message: "Invalid staff role",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    if (phone !== undefined && phone !== null && typeof phone !== "string") {
      return res.status(400).json({
        success: false,
        message: "Phone must be a string",
      });
    }


    let assignedDepartmentId = null;

    if (role === "OFFICER") {
      if (
        typeof departmentId !== "string" ||
        !/^\d+$/.test(departmentId)
      ) {
        return res.status(400).json({
          success: false,
          message: "A valid department ID is required for officers",
        });
      }

      assignedDepartmentId = BigInt(departmentId);

      const department = await prisma.department.findUnique({
        where: {
          departmentId: assignedDepartmentId,
        },
      });

      if (!department || department.isActive === false) {
        return res.status(400).json({
          success: false,
          message: "Department does not exist or is inactive",
        });
      }
    }

  
    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: normalizedEmail,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: "Email address is already registered",
      });
    }


    const staffRole = await prisma.role.findUnique({
      where: {
        roleName: role,
      },
    });

    if (!staffRole) {
      return res.status(500).json({
        success: false,
        message: "Staff role is not configured",
      });
    }


    const passwordHash = await hashPassword(password);


    const user = await prisma.user.create({
      data: {
        fullName: normalizedName,
        email: normalizedEmail,
        passwordHash,
        phone: phone?.trim() || null,
        roleId: staffRole.roleId,
        departmentId: assignedDepartmentId,
      },
      select: {
        userId: true,
        fullName: true,
        email: true,
        phone: true,
        departmentId: true,
        isActive: true,
        createdAt: true,
        role: {
          select: {
            roleName: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Staff account created successfully",
      data: {
        user: {
          ...user,
          userId: user.userId.toString(),
          departmentId: user.departmentId?.toString() ?? null,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};