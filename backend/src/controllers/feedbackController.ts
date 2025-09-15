// src/controllers/feedbackController.ts
import { Request, Response } from "express";
import { prisma } from "../prisma";

export const giveFeedback = async (req: any, res: Response) => {
  try {
    const teacherId = req.user.id; // assume teacher logged in
    const { projectId, comments, rating } = req.body;

    const feedback = await prisma.feedback.create({
      data: {
        comments,
        rating,
        projectId,
        teacherId,
      },
    });

    res.json({ feedback });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "server error" });
  }
};

export const getFeedbackForProject = async (req: Request, res: Response) => {
  try {
    const { projectId } = req.params;
    const feedbacks = await prisma.feedback.findMany({
      where: { projectId: Number(projectId) },
      include: { teacher: true },
    });
    res.json({ feedbacks });
  } catch (err) {
    res.status(500).json({ error: "server error" });
  }
};
