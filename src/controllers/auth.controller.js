
import prisma from "../config/prisma.js";
import { hashPassword } from "../utils/password.util.js";

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, address } = req.body;

    if (!fullName || !email || !password) {
      return res.status(400).json({
        success: false,
        message: "Full name, email and password are required",
      });
    }


    const normalizedName = fullName.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail) {
      return res.status(400).json({
        success: false,
        message: "Full name and email cannot be empty",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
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


    const citizenRole = await prisma.role.findUnique({
      where: {
        roleName: "CITIZEN",
      },
    });

    if (!citizenRole) {
      return res.status(500).json({
        success: false,
        message: "Citizen role is not configured",
      });
    }


    const passwordHash = await hashPassword(password);


    const user = await prisma.user.create({
      data: {
        fullName: normalizedName,
        email: normalizedEmail,
        passwordHash,
        phone: phone?.trim() || null,
        address: address?.trim() || null,
        roleId: citizenRole.roleId,
      },
      select: {
        userId: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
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
  message: "Account registered successfully",
  data: {
    user: {
      ...user,
      userId: user.userId.toString(),
    },
  },
});
  } catch (error) {
    next(error);
  }
};
