import "dotenv/config";
import { PrismaClient } from "@/app/generated/prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

const connectionString = process.env.DATABASE_URL;

if (!connectionString) {
  throw new Error("DATABASE_URL is not defined. Set it in your .env file.");
}

const adapter = new PrismaPg({ connectionString });
const cachedPrisma = globalForPrisma.prisma;
const prisma =
  cachedPrisma && typeof cachedPrisma.serviceCategory === "object"
    ? cachedPrisma
    : new PrismaClient({
        adapter,
      });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export default prisma;