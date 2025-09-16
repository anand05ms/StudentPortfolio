import { Request, Response } from "express";
import { prisma } from "../prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "dev-secret";

export const register = async (req: Request, res: Response) => {
  try {
    console.log("Register request body:", req.body); // Log request body

    const { name, email, password, role, department } = req.body;
    if (!name || !email || !password || !role) {
      console.log("Missing required fields in registration");
      return res.status(400).json({ error: "missing required fields" });
    }

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      console.log("Email already registered:", email);
      return res.status(409).json({ error: "email already registered" });
    }

    const hashed = await bcrypt.hash(password, 10);
    console.log("Password hashed successfully");

    const user = await prisma.user.create({
      data: { name, email, password: hashed, role, department },
    });

    // Sign token
    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: "7d",
    });

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    console.log("User registered successfully:", safeUser);

    res.json({ user: safeUser, token });
  } catch (err) {
    console.error("register error:", err);
    res.status(500).json({ error: "server error" });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    console.log("Login request body:", req.body); // Log request body

    const { email, password } = req.body;
    if (!email || !password) {
      console.log("Missing fields in login");
      return res.status(400).json({ error: "missing fields" });
    }

    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
      console.log("User not found for email:", email);
      return res.status(401).json({ error: "invalid credentials" });
    }

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) {
      console.log("Invalid password for user:", email);
      return res.status(401).json({ error: "invalid credentials" });
    }

    const token = jwt.sign({ userId: user.id, role: user.role }, JWT_SECRET, {
      expiresIn: "7d",
    });
    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    };
    console.log("User logged in successfully:", safeUser);

    res.json({ user: safeUser, token });
  } catch (err) {
    console.error("login error:", err);
    res.status(500).json({ error: "server error" });
  }
};
