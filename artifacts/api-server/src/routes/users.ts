import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.USERS).doc(req.userId!).get();
    if (!doc.exists) {
      res.status(404).json({ error: "Not Found", message: "المستخدم غير موجود" });
      return;
    }
    res.json(formatUser(doc.data(), doc.id));
  } catch (err: any) {
    req.log.error({ err }, "Get profile error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الملف الشخصي" });
  }
});

router.put("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { displayName, bio, interests, country, latitude, longitude, photos, fcmToken } = req.body;
    const updates: Record<string, any> = { updatedAt: FieldValue.serverTimestamp() };

    if (displayName !== undefined) updates.displayName = displayName;
    if (bio !== undefined) updates.bio = bio;
    if (interests !== undefined) updates.interests = interests;
    if (country !== undefined) updates.country = country;
    if (latitude !== undefined) updates.latitude = latitude;
    if (longitude !== undefined) updates.longitude = longitude;
    if (photos !== undefined) updates.photos = photos;
    if (fcmToken !== undefined) updates.fcmToken = fcmToken;

    await db.collection(Collections.USERS).doc(req.userId!).update(updates);
    const updated = await db.collection(Collections.USERS).doc(req.userId!).get();
    res.json(formatUser(updated.data(), updated.id));
  } catch (err: any) {
    req.log.error({ err }, "Update profile error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تحديث الملف الشخصي" });
  }
});

router.get("/discover", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const gender = req.query.gender as string;
    const country = req.query.country as string;
    const vipOnly = req.query.vipOnly === "true";

    let query = db.collection(Collections.USERS)
      .where("isBanned", "==", false)
      .orderBy("isOnline", "desc")
      .limit(limit + page * limit);

    const snap = await query.get();
    let users = snap.docs
      .map(d => ({ id: d.id, ...d.data() }))
      .filter((u: any) => {
        if (u.id === req.userId) return false;
        if (gender && gender !== "all" && u.gender !== gender) return false;
        if (country && u.country !== country) return false;
        if (vipOnly && u.vipLevel === "none") return false;
        return true;
      });

    const total = users.length;
    users = users.slice((page - 1) * limit, page * limit);

    res.json({
      users: users.map((u: any) => formatUser(u, u.id)),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Discover error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المستخدمين" });
  }
});

router.get("/visitors", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap = await db.collection(Collections.PROFILE_VISITS)
      .where("visitedId", "==", req.userId)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();

    const visitorIds = snap.docs.map(d => d.data().visitorId);
    const users = await Promise.all(
      visitorIds.map(id => db.collection(Collections.USERS).doc(id).get())
    );

    const total = (await db.collection(Collections.PROFILE_VISITS)
      .where("visitedId", "==", req.userId).count().get()).data().count;

    res.json({
      users: users.filter(u => u.exists).map(u => formatUser(u.data(), u.id)),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Visitors error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الزوار" });
  }
});

router.get("/:userId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.USERS).doc(req.params.userId).get();
    if (!doc.exists) {
      res.status(404).json({ error: "Not Found", message: "المستخدم غير موجود" });
      return;
    }
    res.json(formatUser(doc.data(), doc.id));
  } catch (err: any) {
    req.log.error({ err }, "Get user error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المستخدم" });
  }
});

router.post("/:userId/visit", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.params.userId === req.userId) {
      res.json({ success: true });
      return;
    }
    await db.collection(Collections.PROFILE_VISITS).add({
      visitorId: req.userId,
      visitedId: req.params.userId,
      createdAt: FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "تم تسجيل الزيارة" });
  } catch (err: any) {
    req.log.error({ err }, "Visit error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تسجيل الزيارة" });
  }
});

router.post("/block/:userId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const blockId = `${req.userId}_${req.params.userId}`;
    await db.collection(Collections.BLOCKS).doc(blockId).set({
      blockerId: req.userId,
      blockedId: req.params.userId,
      createdAt: FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "تم حظر المستخدم" });
  } catch (err: any) {
    req.log.error({ err }, "Block error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل حظر المستخدم" });
  }
});

export default router;
