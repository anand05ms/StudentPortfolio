// src/routes/achievements.ts
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../prisma";
import { authenticate, requireRole } from "../middleware/auth";
import { createAchievement, getAchievements } from "../controllers/achievementsController";

export const achievementsRouter = Router();

// multer storage to /uploads
const uploadDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
const storage = multer.diskStorage({
  destination: (_, __, cb) => cb(null, uploadDir),
  filename: (_, file, cb) => cb(null, `${Date.now()}-${file.originalname}`),
});
const upload = multer({ storage });

/**
 * POST /api/achievements
 * form-data: title, domain, category, date, proof
 */
achievementsRouter.post("/", authenticate, upload.single("proof"), createAchievement);

/**
 * GET /api/achievements
 * query: status, studentId
 */
achievementsRouter.get("/", authenticate, getAchievements);

/**
 * PUT /api/achievements/:id/verify
 * body: { action: "APPROVED"|"REJECTED", comments? }
 * Only faculty can verify
 */
achievementsRouter.put("/:id/verify", authenticate, requireRole("FACULTY"), async (req: any, res) => {
  const { id } = req.params;
  const { action, comments } = req.body;
  const faculty = req.user;

  if (!["APPROVED", "REJECTED"].includes(action)) {
    return res.status(400).json({ error: "action must be APPROVED or REJECTED" });
  }

  try {
    const ach = await prisma.achievement.update({
      where: { id: Number(id) },
      data: {
        status: action === "APPROVED" ? "VERIFIED" : "REJECTED",
        verifiedBy: faculty.id,
        verifiedAt: new Date(),
      },
    });

    await prisma.facultyVerificationLog.create({
      data: {
        achievement: { connect: { id: ach.id } },
        faculty: { connect: { id: faculty.id } },
        action,
        comments,
      },
    });

    res.json({ ok: true, achievement: ach });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message ?? "server error" });
  }
});
