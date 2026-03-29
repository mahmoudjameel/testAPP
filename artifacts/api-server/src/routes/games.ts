import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.GAMES).where("isAvailable", "==", true).get();
    const games = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ games });
  } catch (err: any) {
    req.log.error({ err }, "Get games error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الألعاب" });
  }
});

router.post("/invite", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { gameId, userId, conversationId } = req.body;
    if (!gameId || !userId) {
      res.status(400).json({ error: "Bad Request", message: "اللعبة والمستخدم مطلوبان" });
      return;
    }

    await db.collection(Collections.GAME_INVITES).add({
      gameId,
      fromUserId: req.userId,
      toUserId: userId,
      conversationId: conversationId || null,
      status: "pending",
      createdAt: FieldValue.serverTimestamp(),
    });

    res.json({ success: true, message: "تم إرسال دعوة اللعبة" });
  } catch (err: any) {
    req.log.error({ err }, "Game invite error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال الدعوة" });
  }
});

export default router;
