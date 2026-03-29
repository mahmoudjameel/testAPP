import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.USERS).doc(req.userId!).get();
    const data = doc.data()!;
    res.json({
      userId: req.userId,
      coins: data.coins || 0,
      pearls: data.pearls || 0,
      diamonds: data.diamonds || 0,
      totalSpent: 0,
      totalEarned: 0,
    });
  } catch (err: any) {
    req.log.error({ err }, "Get wallet error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المحفظة" });
  }
});

router.get("/transactions", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap = await db.collection(Collections.TRANSACTIONS)
      .where("userId", "==", req.userId)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();

    const transactions = snap.docs.map(d => ({
      id: d.id,
      ...d.data(),
      createdAt: d.data().createdAt?.toDate?.()?.toISOString(),
    }));

    const total = (await db.collection(Collections.TRANSACTIONS)
      .where("userId", "==", req.userId).count().get()).data().count;

    res.json({
      transactions,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Get transactions error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المعاملات" });
  }
});

router.post("/purchase", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { packageId, paymentMethod, paymentToken } = req.body;
    if (!packageId || !paymentMethod) {
      res.status(400).json({ error: "Bad Request", message: "معرف الحزمة وطريقة الدفع مطلوبان" });
      return;
    }

    const pkgDoc = await db.collection(Collections.COIN_PACKAGES).doc(packageId).get();
    if (!pkgDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "الحزمة غير موجودة" });
      return;
    }

    const pkg = pkgDoc.data()!;
    const totalCoins = (pkg.coins || 0) + (pkg.bonusCoins || 0);
    const txId = generateId();

    await Promise.all([
      db.collection(Collections.USERS).doc(req.userId!).update({
        coins: FieldValue.increment(totalCoins),
      }),
      db.collection(Collections.TRANSACTIONS).doc(txId).set({
        userId: req.userId,
        type: "purchase",
        amount: totalCoins,
        currency: "coins",
        description: `شراء ${pkg.name}`,
        relatedId: packageId,
        createdAt: FieldValue.serverTimestamp(),
      }),
    ]);

    const updated = await db.collection(Collections.USERS).doc(req.userId!).get();

    res.json({
      success: true,
      transactionId: txId,
      coinsAdded: totalCoins,
      newBalance: updated.data()?.coins || 0,
    });
  } catch (err: any) {
    req.log.error({ err }, "Purchase error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل عملية الشراء" });
  }
});

export default router;
