// src/routes/achievements.ts
import { Router } from "express";
import multer from "multer";
import path from "path";
import fs from "fs";
import { prisma } from "../prisma";
import { authenticate, requireRole } from "../middleware/auth";

const router = Router();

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
 * auth required (student)
 * form-data: title, domain, category, date, file:proof
 */
router.post("/", authenticate, upload.single("proof"), async (req: any, res) => {
  const { title, domain, category, date, description } = req.body;
  const user = req.user;
  if (!user) return res.status(401).json({ error: "not authenticated" });

  try {
    const achievement = await prisma.achievement.create({
      data: {
        title,
        description: description ?? "",
        domain,
        category,
        date: date ? new Date(date) : undefined,
        proofUrl: req.file ? `/uploads/${req.file.filename}` : undefined,
        student: { connect: { id: user.id } },
        status: "PENDING",
      },
    });
    res.json({ achievement });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

/**
 * GET /api/achievements
 * optional query: status, studentId
 */
router.get("/", authenticate, async (req: any, res) => {
  const { status, studentId } = req.query;
  const where: any = {};
  if (status) where.status = status;
  if (studentId) where.studentId = Number(studentId);

  try {
    const list = await prisma.achievement.findMany({
      where,
      include: { student: { select: { id: true, name: true, email: true } }, verifier: { select: { id: true, name: true } } },
      orderBy: { date: "desc" },
    });
    res.json({ data: list });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
});

/**
 * PUT /api/achievements/:id/verify
 * body: action (APPROVED/REJECTED), comments
 * Only faculty can verify
 */
router.put("/:id/verify", authenticate, requireRole("FACULTY"), async (req: any, res) => {
  const { id } = req.params;
  const { action, comments } = req.body;
  const faculty = req.user;

  if (!["APPROVED", "REJECTED"].includes(action)) {
    return res.status(400).json({ error: "action must be APPROVED or REJECTED" });
  }

  try {
    // update achievement
    const ach = await prisma.achievement.update({
      where: { id: Number(id) },
      data: {
        status: action === "APPROVED" ? "VERIFIED" : "REJECTED",
        verifiedBy: faculty.id,
        verifiedAt: new Date(),
      },
    });

    // log verification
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

export { router as achievementsRouter };
