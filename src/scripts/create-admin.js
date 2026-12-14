import readline from "node:readline/promises";
import { stdin, stdout } from "node:process";

import prisma from "../config/prisma.js";
import { hashPassword } from "../utils/password.util.js";

const rl = readline.createInterface({
  input: stdin,
  output: stdout,
});

const createAdmin = async () => {
  try {
    const fullName = (await rl.question("Admin full name: ")).trim();
    const email = (await rl.question("Admin email: "))
      .trim()
      .toLowerCase();
    const password = await rl.question("Admin password: ");

    if (!fullName || !email || password.length < 8) {
      throw new Error("Invalid input. Password must be at least 8 characters.");
    }

    const existingUser = await prisma.user.findFirst({
      where: {
        email: {
          equals: email,
          mode: "insensitive",
        },
      },
    });

    if (existingUser) {
      throw new Error("This email is already registered.");
    }

    const adminRole = await prisma.role.findUnique({
      where: {
        roleName: "ADMIN",
      },
    });

    if (!adminRole) {
      throw new Error("ADMIN role does not exist in the database.");
    }

    const passwordHash = await hashPassword(password);

    const admin = await prisma.user.create({
      data: {
        fullName,
        email,
        passwordHash,
        roleId: adminRole.roleId,
        departmentId: null,
      },
      select: {
        userId: true,
        fullName: true,
        email: true,
        role: {
          select: {
            roleName: true,
          },
        },
      },
    });

    console.log("\nAdmin account created successfully:");
    console.log({
      ...admin,
      userId: admin.userId.toString(),
    });
  } catch (error) {
    console.error("\nAdmin creation failed:", error.message);
    process.exitCode = 1;
  } finally {
    rl.close();
    await prisma.$disconnect();
  }
};

createAdmin();