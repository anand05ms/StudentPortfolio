// src/routes/admin.ts
import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth";
import { prisma } from "../prisma";

const router = Router();

/**
 * GET /api/admin/stats
 * only admin
 */
router.get("/stats", authenticate, requireRole("ADMIN"), async (_req, res) => {
  try {
    const totalUsers = await prisma.user.count();
    const totalStudents = await prisma.user.count({ where: { role: "STUDENT" } });
    const totalVerified = await prisma.achievement.count({ where: { status: "VERIFIED" } });
    const pending = await prisma.achievement.count({ where: { status: "PENDING" } });

    res.json({ totalUsers, totalStudents, totalVerified, pending });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

export { router as adminRouter };
