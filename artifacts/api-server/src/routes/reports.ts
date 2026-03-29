import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { reportedUserId, reason, description } = req.body;
    if (!reportedUserId || !reason) {
      res.status(400).json({ error: "Bad Request", message: "المستخدم المُبلَّغ عنه والسبب مطلوبان" });
      return;
    }

    await db.collection(Collections.REPORTS).add({
      reporterId: req.userId,
      reportedId: reportedUserId,
      reason,
      description: description || null,
      status: "pending",
      action: null,
      actionNote: null,
      resolvedBy: null,
      createdAt: FieldValue.serverTimestamp(),
      resolvedAt: null,
    });

    res.status(201).json({ success: true, message: "تم إرسال البلاغ بنجاح" });
  } catch (err: any) {
    req.log.error({ err }, "Create report error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال البلاغ" });
  }
});

export default router;
