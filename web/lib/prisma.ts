import type { PrismaClient as PrismaClientType } from "@prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClientType | undefined;
};

let prismaClientCtor: typeof import("@prisma/client").PrismaClient | undefined;

const createPrismaStub = (): PrismaClientType => {
  const modelProxy = new Proxy(
    {},
    {
      get: (_target, prop) =>
        new Proxy(
          {},
          {
            get: (_modelTarget, method) => {
              if (method === "count") return async () => 0;
              if (method === "findMany" || method === "findFirst" || method === "findUnique")
                return async () => [];
              if (
                method === "create" ||
                method === "createMany" ||
                method === "update" ||
                method === "upsert" ||
                method === "delete" ||
                method === "updateMany" ||
                method === "deleteMany"
              ) {
                return async () => null;
              }
              return async () => null;
            },
          }
        ),
    }
  );

  return new Proxy(
    {},
    {
      get: (_target, prop) => {
        if (prop === "$connect" || prop === "$disconnect" || prop === "$transaction") {
          return async () => undefined;
        }
        if (prop === "$on" || prop === "$use" || prop === "$extends") {
          return () => undefined;
        }
        if (prop === "$executeRaw" || prop === "$queryRaw") {
          return async () => [];
        }
        return modelProxy;
      },
    }
  ) as unknown as PrismaClientType;
};

const createPrismaClient = (): PrismaClientType => {
  if (!process.env.DATABASE_URL) {
    return createPrismaStub();
  }

  if (!prismaClientCtor) {
    const { PrismaClient } = require("@prisma/client") as typeof import("@prisma/client");
    prismaClientCtor = PrismaClient;
  }

  return new prismaClientCtor();
};

export const prisma = globalForPrisma.prisma ?? createPrismaClient();

if (process.env.NODE_ENV !== "production") {
  globalForPrisma.prisma = prisma;
}
