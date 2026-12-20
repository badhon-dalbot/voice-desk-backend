import env from "../config/env.js";
import prisma from "../config/prisma.js";
import { generateAccessToken } from "../utils/jwt.util.js";
import { comparePassword, hashPassword } from "../utils/password.util.js";

export const register = async (req, res, next) => {
  try {
    const { fullName, email, password, phone, address } = req.body;

    // Required field validation
    if (
      typeof fullName !== "string" ||
      typeof phone !== "string" ||
      typeof password !== "string" ||
      !fullName.trim() ||
      !phone.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Full name, phone number and password are required",
      });
    }

    const normalizedName = fullName.trim();
    const normalizedPhone = phone.trim();

    // Email is optional
    if (email !== undefined && email !== null && typeof email !== "string") {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    const normalizedEmail = email?.trim().toLowerCase() || null;

    if (
      normalizedEmail &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid email address",
      });
    }

    if (password.length < 8) {
      return res.status(400).json({
        success: false,
        message: "Password must be at least 8 characters long",
      });
    }

    // Check duplicate phone number
    const existingPhone = await prisma.user.findFirst({
      where: {
        phone: normalizedPhone,
      },
    });

    if (existingPhone) {
      return res.status(409).json({
        success: false,
        message: "Phone number is already registered",
      });
    }

    // Check duplicate email only if provided
    if (normalizedEmail) {
      const existingEmail = await prisma.user.findFirst({
        where: {
          email: {
            equals: normalizedEmail,
            mode: "insensitive",
          },
        },
      });

      if (existingEmail) {
        return res.status(409).json({
          success: false,
          message: "Email address is already registered",
        });
      }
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
        phone: normalizedPhone,
        passwordHash,
        address: address?.trim() || null,
        roleId: citizenRole.roleId,
        isPhoneVerified: false,
      },
      select: {
        userId: true,
        fullName: true,
        email: true,
        phone: true,
        address: true,
        isActive: true,
        isPhoneVerified: true,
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

export const login = async (req, res, next) => {
  try {
    const { identifier, password } = req.body;

    if (
      typeof identifier !== "string" ||
      typeof password !== "string" ||
      !identifier.trim() ||
      !password
    ) {
      return res.status(400).json({
        success: false,
        message: "Phone number/email and password are required",
      });
    }

    const normalizedIdentifier = identifier.trim();
    const isEmail = normalizedIdentifier.includes("@");

    const user = await prisma.user.findFirst({
      where: isEmail
        ? {
            email: {
              equals: normalizedIdentifier.toLowerCase(),
              mode: "insensitive",
            },
          }
        : {
            phone: normalizedIdentifier,
          },
      include: {
        role: {
          select: {
            roleName: true,
          },
        },
      },
    });

    if (!user || !(await comparePassword(password, user.passwordHash))) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number/email or password",
      });
    }

    // Citizens must use phone; staff must use email.
    const isCitizen = user.role.roleName === "CITIZEN";

    if ((isEmail && isCitizen) || (!isEmail && !isCitizen)) {
      return res.status(401).json({
        success: false,
        message: "Invalid phone number/email or password",
      });
    }

    if (user.isActive === false) {
      return res.status(403).json({
        success: false,
        message: "Your account is inactive",
      });
    }

    const token = generateAccessToken(user);

    res.cookie("accessToken", token, {
      httpOnly: true,
      secure: env.NODE_ENV === "production",
      sameSite: env.NODE_ENV === "production" ? "none" : "lax",
      maxAge: 15 * 60 * 1000,
      path: "/",
    });

    return res.status(200).json({
      success: true,
      message: "Login successful",
      data: {
        user: {
          userId: user.userId.toString(),
          fullName: user.fullName,
          email: user.email,
          phone: user.phone,
          address: user.address,
          isActive: user.isActive,
          role: user.role,
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

export const logout = (req, res) => {
  res.clearCookie("accessToken", {
    httpOnly: true,
    secure: env.NODE_ENV === "production",
    sameSite: env.NODE_ENV === "production" ? "none" : "lax",
    path: "/",
  });

  return res.status(200).json({
    success: true,
    message: "Logout successful",
  });
};

export const getCurrentUser = async (req, res, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: {
        userId: req.user.userId,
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

    if (!user || user.isActive === false) {
      return res.status(401).json({
        success: false,
        message: "User account is unavailable",
      });
    }

    return res.status(200).json({
      success: true,
      message: "User retrieved successfully",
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
