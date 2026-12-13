import prisma from "./prisma.js";

try {
  await prisma.$connect();

  console.log("Prisma connected successfully!");

  const result = await prisma.$queryRaw`
    SELECT current_database() AS database,
           current_timestamp AS connected_at
  `;

  console.log(result);

  const tables = await prisma.$queryRaw`
  SELECT table_name
  FROM information_schema.tables
  WHERE table_schema = 'public'
  ORDER BY table_name;
`;

console.log("Database tables:", tables);
} catch (error) {
  console.error("Prisma connection failed:", error);
  process.exitCode = 1;
} finally {
  await prisma.$disconnect();
}