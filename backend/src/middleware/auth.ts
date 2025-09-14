// src/middleware/auth.ts
import { RequestHandler } from "express";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";

interface TokenPayload {
  userId: number;
  role: string;
  iat?: number;
  exp?: number;
}

export const authenticate: RequestHandler = async (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth?.startsWith("Bearer ")) return res.status(401).json({ error: "Missing token" });

  const token = auth.split(" ")[1];
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || "dev-secret") as TokenPayload;
    if (!payload?.userId) return res.status(401).json({ error: "Invalid token" });

    const user = await prisma.user.findUnique({ where: { id: payload.userId } });
    if (!user) return res.status(401).json({ error: "User not found" });

    req.user = { id: user.id, role: user.role, email: user.email, name: user.name };
    next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
};

export const requireRole = (role: string) => {
  return (req: any, res: any, next: any) => {
    if (!req.user) return res.status(401).json({ error: "Not authenticated" });
    // allow ADMIN to do everything
    if (req.user.role === "ADMIN") return next();
    if (req.user.role !== role) return res.status(403).json({ error: "Forbidden" });
    next();
  };
};
