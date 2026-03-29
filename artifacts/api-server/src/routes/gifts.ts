import { Router } from "express";
import { db, Collections, firebaseAvailable } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, requireAdmin, AuthRequest } from "../middlewares/auth.js";
import { store } from "../lib/store.js";

const router = Router();

// ── Public / User endpoints ──────────────────────────────────────────────────

/**
 * GET /api/gifts
 * Returns all active gifts (public — used by mobile app everywhere)
 */
router.get("/", async (req: AuthRequest, res) => {
  try {
    const category = req.query.category as string | undefined;

    if (!firebaseAvailable) {
      let gifts = store.getGifts(true);
      if (category) gifts = gifts.filter(g => g.category === category);
      return res.json({ gifts });
    }

    let query = db.collection(Collections.GIFTS).where("isActive", "==", true);
    const snap = await query.get();
    let gifts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (category) gifts = gifts.filter((g: any) => g.category === category);
    gifts.sort((a: any, b: any) => (a.sortOrder || 0) - (b.sortOrder || 0));

    res.json({ gifts });
  } catch (err: any) {
    req.log?.error({ err }, "Get gifts error");
    // Fallback to store even if Firebase fails
    res.json({ gifts: store.getGifts(true) });
  }
});

/**
 * POST /api/gifts/send
 * Send a gift to someone (deduct coins from sender)
 */
router.post("/send", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { giftId, recipientId, roomId, streamId, quantity = 1 } = req.body;
    if (!giftId || !recipientId) {
      return res.status(400).json({ error: "Bad Request", message: "الهدية والمستلم مطلوبان" });
    }

    if (!firebaseAvailable) {
      // In store mode — just return success (coins handled client-side)
      const gift = store.getGift(giftId);
      if (!gift) return res.status(404).json({ error: "Not Found", message: "الهدية غير موجودة" });
      return res.json({ success: true, coinsSpent: gift.price * quantity, remainingCoins: 0 });
    }

    const [giftDoc, senderDoc] = await Promise.all([
      db.collection(Collections.GIFTS).doc(giftId).get(),
      db.collection(Collections.USERS).doc(req.userId!).get(),
    ]);

    if (!giftDoc.exists) return res.status(404).json({ error: "Not Found", message: "الهدية غير موجودة" });

    const gift = giftDoc.data()!;
    const sender = senderDoc.data()!;
    const totalCoins = gift.price * quantity;

    if ((sender.coins || 0) < totalCoins) {
      return res.status(400).json({ error: "Bad Request", message: "رصيدك من الكوينز غير كافٍ" });
    }

    const txId = generateId();
    await Promise.all([
      db.collection(Collections.USERS).doc(req.userId!).update({ coins: FieldValue.increment(-totalCoins) }),
      db.collection(Collections.USERS).doc(recipientId).update({ pearls: FieldValue.increment(Math.floor(totalCoins * 0.7)) }),
      db.collection(Collections.GIFT_TRANSACTIONS).doc(txId).set({
        senderId: req.userId, recipientId, giftId, roomId: roomId || null,
        streamId: streamId || null, quantity, totalCoins,
        createdAt: FieldValue.serverTimestamp(),
      }),
      db.collection(Collections.NOTIFICATIONS).add({
        userId: recipientId, type: "gift", title: "هدية جديدة! 🎁",
        body: `${sender.displayName} أرسل لك ${gift.name} ${gift.emoji}`,
        data: { giftId, senderId: req.userId }, isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      }),
    ]);

    if (roomId) {
      await db.collection(Collections.ROOMS).doc(roomId).update({
        totalGiftsReceived: FieldValue.increment(totalCoins),
      }).catch(() => {});
    }

    const updatedSender = await db.collection(Collections.USERS).doc(req.userId!).get();
    res.json({ success: true, coinsSpent: totalCoins, remainingCoins: updatedSender.data()?.coins || 0 });
  } catch (err: any) {
    req.log?.error({ err }, "Send gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال الهدية" });
  }
});

// ── Admin endpoints ─────────────────────────────────────────────────────────

/**
 * GET /api/gifts/admin/all
 * Returns ALL gifts (including inactive) — for admin dashboard
 */
router.get("/admin/all", requireAdmin, async (req: AuthRequest, res) => {
  try {
    if (!firebaseAvailable) {
      return res.json({ gifts: store.getGifts(false) });
    }
    const snap = await db.collection(Collections.GIFTS).orderBy("sortOrder").get();
    const gifts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ gifts });
  } catch (err: any) {
    req.log?.error({ err }, "Admin get gifts error");
    res.json({ gifts: store.getGifts(false) });
  }
});

/**
 * POST /api/gifts/admin
 * Create a new gift
 */
router.post("/admin", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, emoji, price, category, sortOrder, isActive = true } = req.body;
    if (!name || !emoji || !price || !category) {
      return res.status(400).json({ error: "Bad Request", message: "جميع الحقول مطلوبة" });
    }

    const giftData = {
      name: name.trim(),
      emoji: emoji.trim(),
      price: Number(price),
      category,
      isActive: Boolean(isActive),
      sortOrder: Number(sortOrder) || store.getGifts(false).length + 1,
    };

    if (!firebaseAvailable) {
      const gift = store.createGift(giftData);
      return res.json({ gift, success: true });
    }

    const docRef = await db.collection(Collections.GIFTS).add({
      ...giftData,
      createdAt: FieldValue.serverTimestamp(),
    });
    const doc = await docRef.get();
    res.json({ gift: { id: doc.id, ...doc.data() }, success: true });
  } catch (err: any) {
    req.log?.error({ err }, "Admin create gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إضافة الهدية" });
  }
});

/**
 * PATCH /api/gifts/admin/:id
 * Update an existing gift
 */
router.patch("/admin/:id", requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  try {
    const updates: Record<string, any> = {};
    const allowed = ["name", "emoji", "price", "category", "sortOrder", "isActive"];
    allowed.forEach(key => {
      if (req.body[key] !== undefined) {
        if (key === "price" || key === "sortOrder") updates[key] = Number(req.body[key]);
        else if (key === "isActive") updates[key] = Boolean(req.body[key]);
        else updates[key] = req.body[key];
      }
    });

    if (!firebaseAvailable) {
      const gift = store.updateGift(id, updates);
      if (!gift) return res.status(404).json({ error: "Not Found" });
      return res.json({ gift, success: true });
    }

    await db.collection(Collections.GIFTS).doc(id).update({ ...updates, updatedAt: FieldValue.serverTimestamp() });
    const doc = await db.collection(Collections.GIFTS).doc(id).get();
    res.json({ gift: { id: doc.id, ...doc.data() }, success: true });
  } catch (err: any) {
    req.log?.error({ err }, "Admin update gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تحديث الهدية" });
  }
});

/**
 * DELETE /api/gifts/admin/:id
 * Delete a gift permanently
 */
router.delete("/admin/:id", requireAdmin, async (req: AuthRequest, res) => {
  const { id } = req.params;
  try {
    if (!firebaseAvailable) {
      const ok = store.deleteGift(id);
      if (!ok) return res.status(404).json({ error: "Not Found" });
      return res.json({ success: true });
    }

    await db.collection(Collections.GIFTS).doc(id).delete();
    res.json({ success: true });
  } catch (err: any) {
    req.log?.error({ err }, "Admin delete gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل حذف الهدية" });
  }
});

export default router;
