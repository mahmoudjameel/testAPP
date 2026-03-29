import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.AGENCIES).where("isActive", "==", true).limit(50).get();
    const agencies = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
      return {
        id: doc.id,
        ...data,
        owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
      };
    }));
    const total = snap.size;
    res.json({ agencies, meta: { total, page: 1, limit: 50, totalPages: 1 } });
  } catch (err: any) {
    req.log.error({ err }, "Get agencies error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الوكالات" });
  }
});

router.get("/my", requireAuth, async (req: AuthRequest, res) => {
  try {
    const userDoc = await db.collection(Collections.USERS).doc(req.userId!).get();
    const agencyId = userDoc.data()?.agencyId;
    if (!agencyId) {
      res.status(404).json({ error: "Not Found", message: "لا توجد وكالة مرتبطة بحسابك" });
      return;
    }
    const agencyDoc = await db.collection(Collections.AGENCIES).doc(agencyId).get();
    if (!agencyDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "الوكالة غير موجودة" });
      return;
    }
    const data = agencyDoc.data()!;
    const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
    res.json({
      id: agencyDoc.id,
      ...data,
      owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
      createdAt: data.createdAt?.toDate?.()?.toISOString(),
    });
  } catch (err: any) {
    req.log.error({ err }, "Get my agency error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب وكالتك" });
  }
});

export default router;
