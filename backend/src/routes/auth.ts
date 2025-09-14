// src/routes/auth.ts
import { Router } from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { prisma } from "../prisma";

const router = Router();
const SALT_ROUNDS = 10;

function signToken(payload: object) {
  return jwt.sign(payload, process.env.JWT_SECRET || "dev-secret", { expiresIn: "7d" });
}

/**
 * Register
 * POST /api/auth/register
 * body: { name, email, password, role }
 */
router.post("/register", async (req, res) => {
  const { name, email, password, role, department } = req.body;
  if (!email || !password || !name || !role) return res.status(400).json({ error: "missing fields" });

  try {
    const hashed = await bcrypt.hash(password, SALT_ROUNDS);
    const user = await prisma.user.create({
      data: { name, email, password: hashed, role, department },
      select: { id: true, name: true, email: true, role: true },
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.json({ user, token });
  } catch (err: any) {
    if (err?.code === "P2002") {
      return res.status(409).json({ error: "email already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

/**
 * Login
 * POST /api/auth/login
 * body: { email, password }
 */
router.post("/login", async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: "missing fields" });

  try {
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: "invalid credentials" });

    const ok = await bcrypt.compare(password, user.password);
    if (!ok) return res.status(401).json({ error: "invalid credentials" });

    const token = signToken({ userId: user.id, role: user.role });
    // Do not send password back
    const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role };
    res.json({ user: safeUser, token });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

export { router as authRouter };
