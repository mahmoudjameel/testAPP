import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const category = req.query.category as string;
    let query = db.collection(Collections.GIFTS).where("isActive", "==", true);

    const snap = await query.get();
    let gifts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    if (category) gifts = gifts.filter((g: any) => g.category === category);

    res.json({ gifts });
  } catch (err: any) {
    req.log.error({ err }, "Get gifts error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الهدايا" });
  }
});

router.post("/send", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { giftId, recipientId, roomId, streamId, quantity = 1 } = req.body;
    if (!giftId || !recipientId) {
      res.status(400).json({ error: "Bad Request", message: "الهدية والمستلم مطلوبان" });
      return;
    }

    const [giftDoc, senderDoc] = await Promise.all([
      db.collection(Collections.GIFTS).doc(giftId).get(),
      db.collection(Collections.USERS).doc(req.userId!).get(),
    ]);

    if (!giftDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "الهدية غير موجودة" });
      return;
    }

    const gift = giftDoc.data()!;
    const sender = senderDoc.data()!;
    const totalCoins = gift.price * quantity;

    if ((sender.coins || 0) < totalCoins) {
      res.status(400).json({ error: "Bad Request", message: "رصيدك من الكوينز غير كافٍ" });
      return;
    }

    const txId = generateId();
    await Promise.all([
      // Deduct coins from sender
      db.collection(Collections.USERS).doc(req.userId!).update({
        coins: FieldValue.increment(-totalCoins),
      }),
      // Add coins to recipient (70% of gift value as pearls)
      db.collection(Collections.USERS).doc(recipientId).update({
        pearls: FieldValue.increment(Math.floor(totalCoins * 0.7)),
      }),
      // Record transaction
      db.collection(Collections.GIFT_TRANSACTIONS).doc(txId).set({
        senderId: req.userId,
        recipientId,
        giftId,
        roomId: roomId || null,
        streamId: streamId || null,
        quantity,
        totalCoins,
        createdAt: FieldValue.serverTimestamp(),
      }),
      // Notify recipient
      db.collection(Collections.NOTIFICATIONS).add({
        userId: recipientId,
        type: "gift",
        title: "هدية جديدة! 🎁",
        body: `${sender.displayName} أرسل لك ${gift.name}`,
        data: { giftId, senderId: req.userId },
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      }),
    ]);

    // Update room/stream gift count
    if (roomId) {
      await db.collection(Collections.ROOMS).doc(roomId).update({
        totalGiftsReceived: FieldValue.increment(totalCoins),
      }).catch(() => {});
    }

    const updatedSender = await db.collection(Collections.USERS).doc(req.userId!).get();

    res.json({
      success: true,
      coinsSpent: totalCoins,
      remainingCoins: updatedSender.data()?.coins || 0,
    });
  } catch (err: any) {
    req.log.error({ err }, "Send gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال الهدية" });
  }
});

export default router;
