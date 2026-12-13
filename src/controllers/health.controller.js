import prisma from "../config/prisma.js";

export const getHealth = async (req, res, next) => {
  try {
    await prisma.$queryRaw`SELECT 1`;

    res.status(200).json({
      success: true,
      message: "VoiceDesk BD API is healthy",
      data: {
        server: "UP",
        database: "CONNECTED",
        timestamp: new Date().toISOString(),
      },
    });
  } catch (error) {
    next(error);
  }
};