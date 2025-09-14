import { Request, Response } from "express";
import { prisma } from "../prisma";
import path from "path";
import fs from "fs";
import archiver from "archiver";

/**
 * Download user's portfolio as ZIP
 */
export const downloadPortfolio = async (req: any, res: Response) => {
  const userId = req.user.id;

  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true, achievements: true },
    });

    if (!user) return res.status(404).json({ error: "User not found" });

    const zipName = `portfolio-${userId}-${Date.now()}.zip`;
    const zipPath = path.join(process.cwd(), "uploads", "portfolio", zipName);

    // Ensure folder exists
    const portfolioDir = path.dirname(zipPath);
    if (!fs.existsSync(portfolioDir)) fs.mkdirSync(portfolioDir, { recursive: true });

    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", () => {
      res.download(zipPath, zipName);
    });

    archive.on("error", (err) => {
      throw err;
    });

    archive.pipe(output);

    // Add profile
    archive.append(JSON.stringify(user.studentProfile ?? {}, null, 2), { name: "profile.json" });

    // Add achievements and proofs
    for (const ach of user.achievements) {
      archive.append(JSON.stringify(ach, null, 2), { name: `achievement-${ach.id}.json` });
      if (ach.proofUrl) {
        const proofPath = path.join(process.cwd(), ach.proofUrl);
        if (fs.existsSync(proofPath)) {
          archive.file(proofPath, { name: `proof-${ach.id}${path.extname(proofPath)}` });
        }
      }
    }

    await archive.finalize();
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
};
