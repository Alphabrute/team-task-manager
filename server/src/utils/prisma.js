import { PrismaClient } from "@prisma/client";

const prisma = globalThis.__teamTaskPrisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalThis.__teamTaskPrisma = prisma;
}

export default prisma;
