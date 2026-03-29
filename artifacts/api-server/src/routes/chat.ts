import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/conversations", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

    const snap1 = await db.collection(Collections.CONVERSATIONS)
      .where("user1Id", "==", req.userId)
      .orderBy("lastMessageAt", "desc")
      .limit(limit)
      .get();
    const snap2 = await db.collection(Collections.CONVERSATIONS)
      .where("user2Id", "==", req.userId)
      .orderBy("lastMessageAt", "desc")
      .limit(limit)
      .get();

    const allConvs = [...snap1.docs, ...snap2.docs]
      .sort((a, b) => {
        const aTime = a.data().lastMessageAt?.toMillis?.() || 0;
        const bTime = b.data().lastMessageAt?.toMillis?.() || 0;
        return bTime - aTime;
      })
      .slice(0, limit);

    const conversations = await Promise.all(allConvs.map(async (doc) => {
      const data = doc.data();
      const partnerId = data.user1Id === req.userId ? data.user2Id : data.user1Id;
      const [partnerDoc, lastMsgSnap, unreadSnap] = await Promise.all([
        db.collection(Collections.USERS).doc(partnerId).get(),
        db.collection(Collections.MESSAGES)
          .where("conversationId", "==", doc.id)
          .orderBy("createdAt", "desc")
          .limit(1)
          .get(),
        db.collection(Collections.MESSAGES)
          .where("conversationId", "==", doc.id)
          .where("senderId", "!=", req.userId)
          .where("isRead", "==", false)
          .count()
          .get(),
      ]);

      const lastMsg = lastMsgSnap.empty ? null : {
        id: lastMsgSnap.docs[0].id,
        ...lastMsgSnap.docs[0].data(),
        createdAt: lastMsgSnap.docs[0].data().createdAt?.toDate?.()?.toISOString(),
      };

      return {
        id: doc.id,
        participant: partnerDoc.exists ? formatUser(partnerDoc.data(), partnerDoc.id) : null,
        lastMessage: lastMsg,
        unreadCount: unreadSnap.data().count,
        chatLevel: data.chatLevel || 0,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
      };
    }));

    const total = conversations.length;
    res.json({
      conversations: conversations.filter(c => c.participant !== null),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Get conversations error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المحادثات" });
  }
});

router.get("/conversations/:conversationId/messages", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 50;

    const snap = await db.collection(Collections.MESSAGES)
      .where("conversationId", "==", req.params.conversationId)
      .orderBy("createdAt", "desc")
      .limit(limit)
      .offset((page - 1) * limit)
      .get();

    const messages = snap.docs.map(doc => ({
      id: doc.id,
      ...doc.data(),
      createdAt: doc.data().createdAt?.toDate?.()?.toISOString(),
    }));

    // Mark messages as read
    const unreadBatch = db.batch();
    snap.docs
      .filter(d => d.data().senderId !== req.userId && !d.data().isRead)
      .forEach(d => unreadBatch.update(d.ref, { isRead: true }));
    await unreadBatch.commit().catch(() => {});

    const total = (await db.collection(Collections.MESSAGES)
      .where("conversationId", "==", req.params.conversationId)
      .count().get()).data().count;

    res.json({
      messages: messages.reverse(),
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Get messages error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الرسائل" });
  }
});

router.post("/conversations/:conversationId/messages", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { type, content, giftId } = req.body;
    if (!type) {
      res.status(400).json({ error: "Bad Request", message: "نوع الرسالة مطلوب" });
      return;
    }

    const convDoc = await db.collection(Collections.CONVERSATIONS).doc(req.params.conversationId).get();
    if (!convDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "المحادثة غير موجودة" });
      return;
    }

    const msgId = generateId();
    const msgData = {
      conversationId: req.params.conversationId,
      senderId: req.userId,
      type,
      content: content || null,
      giftId: giftId || null,
      isRead: false,
      isDeleted: false,
      createdAt: FieldValue.serverTimestamp(),
    };

    await Promise.all([
      db.collection(Collections.MESSAGES).doc(msgId).set(msgData),
      convDoc.ref.update({
        lastMessageAt: FieldValue.serverTimestamp(),
        chatLevel: FieldValue.increment(1),
      }),
    ]);

    // Send push notification to the other participant
    const convData = convDoc.data()!;
    const recipientId = convData.user1Id === req.userId ? convData.user2Id : convData.user1Id;
    try {
      const recipientDoc = await db.collection(Collections.USERS).doc(recipientId).get();
      const senderDoc = await db.collection(Collections.USERS).doc(req.userId!).get();
      const fcmToken = recipientDoc.data()?.fcmToken;
      
      await db.collection(Collections.NOTIFICATIONS).add({
        userId: recipientId,
        type: "message",
        title: senderDoc.data()?.displayName || "رسالة جديدة",
        body: type === "text" ? content : `${type === "gift" ? "هدية 🎁" : "وسائط"}`,
        data: { conversationId: req.params.conversationId },
        isRead: false,
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch {}

    res.status(201).json({ id: msgId, ...msgData, createdAt: new Date().toISOString() });
  } catch (err: any) {
    req.log.error({ err }, "Send message error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إرسال الرسالة" });
  }
});

export default router;
