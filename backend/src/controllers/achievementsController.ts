import { Request, Response } from "express";
import { prisma } from "../prisma";

// Create achievement
export const createAchievement = async (req: any, res: Response) => {
  try {
    const { title, domain, category, date, description } = req.body;
    if (!req.user) return res.status(401).json({ error: "not authenticated" });
    if (!title || !domain) return res.status(400).json({ error: "missing required fields" });

    const achievement = await prisma.achievement.create({
      data: {
        title,
        description: description ?? "",
        domain,
        category,
        date: date ? new Date(date) : undefined,
        proofUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
        studentId: req.user.id,
        status: "PENDING",
      },
    });

    res.json({ achievement });
  } catch (err) {
    console.error("createAchievement error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Get all achievements (optional filter)
export const getAchievements = async (req: Request, res: Response) => {
  try {
    const { status, studentId } = req.query;
    const where: any = {};
    if (status) where.status = status;
    if (studentId) where.studentId = Number(studentId);

    const achievements = await prisma.achievement.findMany({
      where,
      include: {
        student: { select: { id: true, name: true, email: true } },
        verifier: { select: { id: true, name: true } },
      },
      orderBy: { date: "desc" },
    });

    res.json({ achievements });
  } catch (err) {
    console.error("getAchievements error:", err);
    res.status(500).json({ error: "server error" });
  }
};

// Verify achievement (faculty only)
export const verifyAchievement = async (req: any, res: Response) => {
  try {
    const { id } = req.params;
    const { action, comments } = req.body;

    if (req.user.role !== "FACULTY") {
      return res.status(403).json({ error: "Forbidden" });
    }

    if (!["APPROVED", "REJECTED"].includes(action)) {
      return res.status(400).json({ error: "action must be APPROVED or REJECTED" });
    }

    const achievement = await prisma.achievement.update({
      where: { id: Number(id) },
      data: {
        status: action === "APPROVED" ? "VERIFIED" : "REJECTED",
        verifiedBy: req.user.id,
        verifiedAt: new Date(),
      },
    });

    await prisma.facultyVerificationLog.create({
      data: {
        achievementId: achievement.id,
        facultyId: req.user.id,
        action,
        comments,
      },
    });

    res.json({ ok: true, achievement });
  } catch (err) {
    console.error("verifyAchievement error:", err);
    res.status(500).json({ error: "server error" });
  }
};
