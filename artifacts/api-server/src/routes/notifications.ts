import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap = await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();

    const notifications = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString(),
    }));

    const unreadCount = (await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId)
      .where("isRead", "==", false)
      .count().get()).data().count;

    const total = (await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId).count().get()).data().count;

    res.json({
      notifications,
      unreadCount,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Get notifications error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الإشعارات" });
  }
});

router.post("/read-all", requireAuth, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId)
      .where("isRead", "==", false)
      .get();

    const batch = db.batch();
    snap.docs.forEach(d => batch.update(d.ref, { isRead: true }));
    await batch.commit();

    res.json({ success: true, message: "تم تحديد جميع الإشعارات كمقروءة" });
  } catch (err: any) {
    req.log.error({ err }, "Mark all read error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تحديث الإشعارات" });
  }
});

router.post("/fcm-token", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { token } = req.body;
    if (!token) {
      res.status(400).json({ error: "Bad Request", message: "الرمز مطلوب" });
      return;
    }
    await db.collection(Collections.USERS).doc(req.userId!).update({ fcmToken: token });
    res.json({ success: true, message: "تم تحديث رمز الإشعار" });
  } catch (err: any) {
    req.log.error({ err }, "FCM token error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تحديث رمز الإشعار" });
  }
});

export default router;
