import prisma from "../config/prisma.js";

const main = async () => {
  const departments = await prisma.department.findMany({
    select: {
      departmentId: true,
      departmentName: true,
      isActive: true,
    },
    orderBy: {
      departmentId: "asc",
    },
  });

  console.log(
    departments.map((department) => ({
      ...department,
      departmentId: department.departmentId.toString(),
    }))
  );
};

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());