import { Request, Response } from "express";
import { prisma } from "../prisma";

/**
 * GET current user's profile
 */
export const getMyProfile = async (req: any, res: Response) => {
  try {
    const userId = req.user.id;
    const profile = await prisma.user.findUnique({
      where: { id: userId },
      include: { 
        studentProfile: true,
        achievements: { orderBy: { date: "desc" } } 
      },
    });

    res.json({ profile });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
};

/**
 * PUT update user's profile
 */
export const updateProfile = async (req: any, res: Response) => {
  const userId = req.user.id;
  const { name, department, studentProfile } = req.body;

  try {
    // update user fields
    await prisma.user.update({
      where: { id: userId },
      data: { name, department },
    });

    if (studentProfile) {
      // upsert student profile
      await prisma.studentProfile.upsert({
        where: { userId },
        create: { userId, ...studentProfile },
        update: { ...studentProfile },
      });
    }

    const updated = await prisma.user.findUnique({
      where: { id: userId },
      include: { studentProfile: true, achievements: { orderBy: { date: "desc" } } },
    });

    res.json({ updated });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
};
