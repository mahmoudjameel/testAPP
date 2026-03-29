import { Router } from "express";
import { db, Collections, firebaseAvailable } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";
import { store } from "../lib/store.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    const notifs = store.getNotifications(req.userId!);
    const unreadCount = notifs.filter(n => !n.isRead).length;
    return res.json({ notifications: notifs, unreadCount, meta: { total: notifs.length, page: 1, limit: 50, totalPages: 1 } });
  }
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap = await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId)
      .orderBy("createdAt", "desc")
      .limit(limit).offset((page - 1) * limit).get();

    const notifications = snap.docs.map(d => ({
      id: d.id, ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString(),
    }));

    const unreadCount = (await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId)
      .where("isRead", "==", false).count().get()).data().count;

    const total = (await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId).count().get()).data().count;

    res.json({ notifications, unreadCount, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch {
    const notifs = store.getNotifications(req.userId!);
    const unreadCount = notifs.filter(n => !n.isRead).length;
    res.json({ notifications: notifs, unreadCount, meta: { total: notifs.length, page: 1, limit: 50, totalPages: 1 } });
  }
});

router.post("/read-all", requireAuth, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    store.markAllNotificationsRead(req.userId!);
    return res.json({ success: true });
  }
  try {
    const snap = await db.collection(Collections.NOTIFICATIONS)
      .where("userId", "==", req.userId).where("isRead", "==", false).get();
    const batch = db.batch();
    snap.docs.forEach(d => batch.update(d.ref, { isRead: true }));
    await batch.commit();
    res.json({ success: true, message: "تم تحديد جميع الإشعارات كمقروءة" });
  } catch {
    store.markAllNotificationsRead(req.userId!);
    res.json({ success: true });
  }
});

router.post("/read/:id", requireAuth, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    store.markNotificationRead(req.params.id, req.userId!);
    return res.json({ success: true });
  }
  try {
    await db.collection(Collections.NOTIFICATIONS).doc(req.params.id).update({ isRead: true });
    res.json({ success: true });
  } catch {
    store.markNotificationRead(req.params.id, req.userId!);
    res.json({ success: true });
  }
});

router.post("/fcm-token", requireAuth, async (req: AuthRequest, res) => {
  const { token } = req.body;
  if (!token) return res.status(400).json({ error: "Bad Request", message: "الرمز مطلوب" });
  if (!firebaseAvailable) return res.json({ success: true });
  try {
    await db.collection(Collections.USERS).doc(req.userId!).update({ fcmToken: token });
    res.json({ success: true, message: "تم تحديث رمز الإشعار" });
  } catch {
    res.json({ success: true });
  }
});

export default router;
