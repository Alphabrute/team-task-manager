import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import prisma from "../utils/prisma.js";
import {
  AppError,
  asyncHandler,
  isValidEmail,
  normalizeEmail,
  requireString,
  userSelect
} from "../utils/http.js";

const signToken = (userId) => {
  if (!process.env.JWT_SECRET) {
    throw new AppError("JWT_SECRET is not configured", 500);
  }

  return jwt.sign({ userId }, process.env.JWT_SECRET, { expiresIn: "7d" });
};

const authResponse = (user) => ({
  token: signToken(user.id),
  user
});

export const signup = asyncHandler(async (req, res) => {
  const name = requireString(req.body.name, "Name");
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");

  if (!isValidEmail(email)) {
    throw new AppError("A valid email is required", 400);
  }

  if (password.length < 6) {
    throw new AppError("Password must be at least 6 characters", 400);
  }

  const existingUser = await prisma.user.findUnique({ where: { email } });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const user = await prisma.user.create({
    data: {
      name,
      email,
      password: hashedPassword
    },
    select: userSelect
  });

  res.status(201).json(authResponse(user));
});

export const login = asyncHandler(async (req, res) => {
  const email = normalizeEmail(req.body.email);
  const password = String(req.body.password || "");

  if (!isValidEmail(email) || !password) {
    throw new AppError("Email and password are required", 400);
  }

  const userWithPassword = await prisma.user.findUnique({ where: { email } });
  const passwordMatches = userWithPassword
    ? await bcrypt.compare(password, userWithPassword.password)
    : false;

  if (!userWithPassword || !passwordMatches) {
    throw new AppError("Invalid email or password", 401);
  }

  const { password: _password, ...user } = userWithPassword;
  res.json(authResponse(user));
});

export const me = asyncHandler(async (req, res) => {
  res.json({ user: req.user });
});
