import { Prisma } from "@prisma/client";

const formatPrismaError = (err) => {
  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === "P2002") {
      return { statusCode: 409, message: "A record with this value already exists" };
    }
    if (err.code === "P2025") {
      return { statusCode: 404, message: "Record not found" };
    }
  }

  return null;
};

export const notFound = (req, res) => {
  res.status(404).json({ message: "Route not found" });
};

export const errorHandler = (err, req, res, next) => {
  const prismaError = formatPrismaError(err);
  const statusCode = prismaError?.statusCode || err.statusCode || 500;
  const message = prismaError?.message || err.message || "Internal server error";

  if (process.env.NODE_ENV !== "test") {
    console.error(`[${req.method}] ${req.originalUrl}`, err);
  }

  res.status(statusCode).json({
    message: statusCode === 500 && process.env.NODE_ENV === "production" ? "Internal server error" : message
  });
};
