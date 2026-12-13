
import app from "./app.js";
import prisma from "./config/prisma.js";
import env from "./config/env.js";

let server;

const startServer = async () => {
  try {
   
    await prisma.$connect();
    console.log("Prisma PostgreSQL connected successfully");


    server = app.listen(env.PORT, () => {
      console.log(
        `VoiceDesk BD API running at http://localhost:${env.PORT}`
      );
    });
  } catch (error) {
    console.error("Server startup failed:", error);
    await prisma.$disconnect();
    process.exit(1);
  }
};

const shutdown = async (signal) => {
  console.log(`${signal} received. Shutting down...`);

  if (server) {
    server.close(async () => {
      try {
        await prisma.$disconnect();
        console.log("Prisma disconnected successfully");
        process.exit(0);
      } catch (error) {
        console.error("Shutdown error:", error);
        process.exit(1);
      }
    });
  } else {
    await prisma.$disconnect();
    process.exit(0);
  }
};

process.on("SIGINT", () => shutdown("SIGINT"));
process.on("SIGTERM", () => shutdown("SIGTERM"));

startServer();
