// src/routes/admin.ts
import { Router } from "express";
import { prisma } from "../prisma";
import { authenticate, requireRole } from "../middleware/auth";

export const adminRouter = Router();

/**
 * GET /api/admin/users
 * Admin only - list all users
 */
adminRouter.get("/users", authenticate, requireRole("ADMIN"), async (_, res) => {
  try {
    const users = await prisma.user.findMany({
      select: { id: true, name: true, email: true, role: true, department: true },
      orderBy: { id: "asc" },
    });
    res.json({ users });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

/**
 * PUT /api/admin/users/:id/role
 */
adminRouter.put("/users/:id/role", authenticate, requireRole("ADMIN"), async (req, res) => {
  const { id } = req.params;
  const { role } = req.body;

  if (!["STUDENT", "FACULTY", "ADMIN"].includes(role)) {
    return res.status(400).json({ error: "Invalid role" });
  }

  try {
    const updated = await prisma.user.update({
      where: { id: Number(id) },
      data: { role },
      select: { id: true, name: true, email: true, role: true },
    });
    res.json({ updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

/**
 * DELETE /api/admin/users/:id
 */
adminRouter.delete("/users/:id", authenticate, requireRole("ADMIN"), async (req, res) => {
  const { id } = req.params;
  try {
    await prisma.user.delete({ where: { id: Number(id) } });
    res.json({ ok: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});
