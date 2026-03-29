import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.post("/like/:userId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const toUserId = req.params.userId;
    const fromUserId = req.userId!;
    const isSuperLike = req.body?.isSuperLike === true;

    if (toUserId === fromUserId) {
      res.status(400).json({ error: "Bad Request", message: "لا يمكنك الإعجاب بنفسك" });
      return;
    }

    // Check like limits for regular users
    const userDoc = await db.collection(Collections.USERS).doc(fromUserId).get();
    const userData = userDoc.data()!;

    if (userData.vipLevel === "none") {
      const dailyLikesUsed = userData.dailyLikesUsed || 0;
      if (!isSuperLike && dailyLikesUsed >= 20) {
        res.status(429).json({ error: "Too Many Requests", message: "وصلت للحد اليومي من الإعجابات (20). ترقّ إلى VIP للحصول على إعجابات غير محدودة" });
        return;
      }
      if (isSuperLike && (userData.dailySuperLikesUsed || 0) >= 3) {
        res.status(429).json({ error: "Too Many Requests", message: "وصلت للحد اليومي من Super Like (3)" });
        return;
      }
    }

    // Record the like
    const likeId = `${fromUserId}_${toUserId}`;
    await db.collection(Collections.LIKES).doc(likeId).set({
      fromUserId,
      toUserId,
      type: isSuperLike ? "super" : "regular",
      createdAt: FieldValue.serverTimestamp(),
    });

    // Increment daily likes counter
    await userDoc.ref.update({
      dailyLikesUsed: FieldValue.increment(isSuperLike ? 0 : 1),
      dailySuperLikesUsed: FieldValue.increment(isSuperLike ? 1 : 0),
    });

    // Check for mutual like (match)
    const reverseSnap = await db.collection(Collections.LIKES).doc(`${toUserId}_${fromUserId}`).get();
    
    if (reverseSnap.exists) {
      // It's a match!
      const matchId = generateId();
      const convId = generateId();

      const matchData = {
        user1Id: fromUserId,
        user2Id: toUserId,
        conversationId: convId,
        matchedAt: FieldValue.serverTimestamp(),
        isActive: true,
      };

      await Promise.all([
        db.collection(Collections.MATCHES).doc(matchId).set(matchData),
        db.collection(Collections.CONVERSATIONS).doc(convId).set({
          user1Id: fromUserId,
          user2Id: toUserId,
          chatLevel: 0,
          lastMessageAt: null,
          createdAt: FieldValue.serverTimestamp(),
        }),
      ]);

      // Send notification
      try {
        await db.collection(Collections.NOTIFICATIONS).add({
          userId: toUserId,
          type: "match",
          title: "تطابق جديد! 🎉",
          body: `أنت وـ${userData.displayName} متطابقان الآن`,
          data: { matchId },
          isRead: false,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch {}

      res.json({ isMatch: true, matchId, message: "تطابق! يمكنك الآن بدء المحادثة 🎉" });
    } else {
      // Notify the other user about the like
      try {
        await db.collection(Collections.NOTIFICATIONS).add({
          userId: toUserId,
          type: "like",
          title: isSuperLike ? "Super Like! ⭐" : "إعجاب جديد ❤️",
          body: `${userData.displayName} ${isSuperLike ? "أعجب بك بشكل خاص" : "أعجب بك"}`,
          data: { fromUserId },
          isRead: false,
          createdAt: FieldValue.serverTimestamp(),
        });
      } catch {}

      res.json({ isMatch: false, message: "تم إرسال الإعجاب" });
    }
  } catch (err: any) {
    req.log.error({ err }, "Like error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال الإعجاب" });
  }
});

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap1 = await db.collection(Collections.MATCHES)
      .where("user1Id", "==", req.userId)
      .where("isActive", "==", true)
      .limit(limit)
      .get();

    const snap2 = await db.collection(Collections.MATCHES)
      .where("user2Id", "==", req.userId)
      .where("isActive", "==", true)
      .limit(limit)
      .get();

    const allMatches = [...snap1.docs, ...snap2.docs];
    const matches = await Promise.all(allMatches.map(async (doc) => {
      const data = doc.data();
      const otherUserId = data.user1Id === req.userId ? data.user2Id : data.user1Id;
      const userDoc = await db.collection(Collections.USERS).doc(otherUserId).get();
      return {
        id: doc.id,
        user: userDoc.exists ? formatUser(userDoc.data(), userDoc.id) : null,
        matchedAt: data.matchedAt?.toDate?.()?.toISOString() || null,
        hasConversation: !!data.conversationId,
        conversationId: data.conversationId,
      };
    }));

    res.json({
      matches: matches.filter(m => m.user !== null),
      meta: { total: matches.length, page, limit, totalPages: 1 },
    });
  } catch (err: any) {
    req.log.error({ err }, "Get matches error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب التطابقات" });
  }
});

router.get("/likes-received", requireAuth, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.LIKES)
      .where("toUserId", "==", req.userId)
      .orderBy("createdAt", "desc")
      .limit(50)
      .get();

    const users = await Promise.all(snap.docs.map(d =>
      db.collection(Collections.USERS).doc(d.data().fromUserId).get()
    ));

    res.json({
      users: users.filter(u => u.exists).map(u => formatUser(u.data(), u.id)),
      meta: { total: users.length, page: 1, limit: 50, totalPages: 1 },
    });
  } catch (err: any) {
    req.log.error({ err }, "Likes received error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الإعجابات" });
  }
});

export default router;
