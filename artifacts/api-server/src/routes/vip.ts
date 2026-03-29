import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/plans", requireAuth, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.VIP_PLANS).where("isActive", "==", true).get();
    const plans = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ plans });
  } catch (err: any) {
    req.log.error({ err }, "Get VIP plans error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب خطط VIP" });
  }
});

router.post("/subscribe", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { planId, duration, paymentToken } = req.body;
    if (!planId || !duration) {
      res.status(400).json({ error: "Bad Request", message: "الخطة والمدة مطلوبتان" });
      return;
    }

    const planDoc = await db.collection(Collections.VIP_PLANS).doc(planId).get();
    if (!planDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "الخطة غير موجودة" });
      return;
    }

    const plan = planDoc.data()!;
    const startDate = new Date();
    const endDate = new Date(startDate);
    if (duration === "yearly") {
      endDate.setFullYear(endDate.getFullYear() + 1);
    } else {
      endDate.setMonth(endDate.getMonth() + 1);
    }

    const subId = generateId();
    await Promise.all([
      db.collection(Collections.VIP_SUBSCRIPTIONS).doc(subId).set({
        userId: req.userId,
        planId,
        level: plan.level,
        duration,
        startDate: FieldValue.serverTimestamp(),
        endDate,
        isActive: true,
        paymentToken: paymentToken || null,
        createdAt: FieldValue.serverTimestamp(),
      }),
      db.collection(Collections.USERS).doc(req.userId!).update({
        vipLevel: plan.level,
      }),
    ]);

    res.json({
      id: subId,
      userId: req.userId,
      planId,
      level: plan.level,
      startDate: startDate.toISOString(),
      endDate: endDate.toISOString(),
      isActive: true,
    });
  } catch (err: any) {
    req.log.error({ err }, "Subscribe VIP error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل الاشتراك في VIP" });
  }
});

export default router;
