import { PrismaClient } from "@prisma/client";

const prismaClientSingleton = () => {
  let url = process.env.DATABASE_URL;
  if (url) {
    if (!url.includes("pgbouncer=true")) {
      url += (url.includes("?") ? "&" : "?") + "pgbouncer=true";
    }
    if (!url.includes("pool_timeout")) {
      url += "&pool_timeout=45";
    }
    if (!url.includes("connection_limit")) {
      url += "&connection_limit=5";
    }
  }
  return new PrismaClient({
    datasources: url ? { db: { url } } : undefined,
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });
};

const globalForPrisma = globalThis as unknown as {
  prisma: ReturnType<typeof prismaClientSingleton> | undefined;
};

export const prisma = globalForPrisma.prisma ?? prismaClientSingleton();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}

