export class AppError extends Error {
  constructor(message, statusCode = 500) {
    super(message);
    this.statusCode = statusCode;
  }
}

export const asyncHandler = (handler) => (req, res, next) => {
  Promise.resolve(handler(req, res, next)).catch(next);
};

export const parseId = (value, label = "ID") => {
  const id = Number(value);
  if (!Number.isInteger(id) || id <= 0) {
    throw new AppError(`${label} must be a valid positive number`, 400);
  }
  return id;
};

export const normalizeEmail = (email) => String(email || "").trim().toLowerCase();

export const isValidEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

export const requireString = (value, label) => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new AppError(`${label} is required`, 400);
  }
  return value.trim();
};

export const optionalString = (value) => {
  if (value === undefined || value === null || value === "") {
    return null;
  }
  return String(value).trim();
};

export const requireEnum = (value, allowedValues, label) => {
  if (!allowedValues.includes(value)) {
    throw new AppError(`${label} must be one of: ${allowedValues.join(", ")}`, 400);
  }
  return value;
};

export const requireDate = (value, label = "Date") => {
  if (!value) {
    throw new AppError(`${label} is required`, 400);
  }
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    throw new AppError(`${label} must be a valid date`, 400);
  }
  return date;
};

export const userSelect = {
  id: true,
  name: true,
  email: true,
  createdAt: true,
  updatedAt: true
};
