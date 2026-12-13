
import prisma from "./prisma.js";

try {
  await prisma.$connect();

  const result = await prisma.$queryRaw`
    SELECT current_database() AS database,
           NOW() AS connected_at
  `;

  console.log("Prisma connected successfully!");
  console.log(result);
} catch (error) {
  console.error("Prisma connection failed:", error.message);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}
