import { Router } from "express";
import { db, Collections } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const category = req.query.category as string;

    let query = db.collection(Collections.ROOMS)
      .where("isLive", "==", true)
      .orderBy("listenerCount", "desc")
      .limit(limit);

    const snap = await query.get();
    const rooms = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
      const seatsSnap = await db.collection(Collections.ROOM_SEATS).where("roomId", "==", doc.id).get();
      
      const seats = await Promise.all(seatsSnap.docs.map(async seatDoc => {
        const seat = seatDoc.data();
        let user = null;
        if (seat.userId) {
          const userDoc = await db.collection(Collections.USERS).doc(seat.userId).get();
          if (userDoc.exists) user = formatUser(userDoc.data(), userDoc.id);
        }
        return { seatNumber: seat.seatNumber, user, isMuted: seat.isMuted, isLocked: seat.isLocked };
      }));

      return {
        id: doc.id,
        name: data.name,
        description: data.description,
        coverImage: data.coverImage,
        owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
        category: data.category,
        isPrivate: data.isPrivate,
        seats,
        listenerCount: data.listenerCount || 0,
        totalGiftsReceived: data.totalGiftsReceived || 0,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
        isLive: data.isLive,
      };
    }));

    const total = (await db.collection(Collections.ROOMS).where("isLive", "==", true).count().get()).data().count;
    res.json({ rooms, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err: any) {
    req.log.error({ err }, "Get rooms error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الغرف" });
  }
});

router.post("/", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { name, description, category, isPrivate, coverImage } = req.body;
    if (!name) {
      res.status(400).json({ error: "Bad Request", message: "اسم الغرفة مطلوب" });
      return;
    }

    const roomId = generateId();
    const channelName = `room_${roomId.replace(/-/g, "").substring(0, 16)}`;

    const roomData = {
      name,
      description: description || "",
      coverImage: coverImage || null,
      ownerId: req.userId,
      category: category || "general",
      isPrivate: isPrivate || false,
      isLive: true,
      listenerCount: 1,
      totalGiftsReceived: 0,
      agoraChannelName: channelName,
      createdAt: FieldValue.serverTimestamp(),
    };

    await db.collection(Collections.ROOMS).doc(roomId).set(roomData);

    // Add 8 empty seats
    const seatBatch = db.batch();
    for (let i = 1; i <= 8; i++) {
      const seatRef = db.collection(Collections.ROOM_SEATS).doc(`${roomId}_${i}`);
      seatBatch.set(seatRef, {
        roomId,
        seatNumber: i,
        userId: i === 1 ? req.userId : null,
        isMuted: false,
        isLocked: false,
      });
    }
    await seatBatch.commit();

    const ownerDoc = await db.collection(Collections.USERS).doc(req.userId!).get();
    res.status(201).json({
      id: roomId,
      ...roomData,
      owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
      seats: Array.from({ length: 8 }, (_, i) => ({
        seatNumber: i + 1,
        user: i === 0 ? formatUser(ownerDoc.data(), ownerDoc.id!) : null,
        isMuted: false,
        isLocked: false,
      })),
      createdAt: new Date().toISOString(),
    });
  } catch (err: any) {
    req.log.error({ err }, "Create room error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنشاء الغرفة" });
  }
});

router.get("/:roomId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.ROOMS).doc(req.params.roomId).get();
    if (!doc.exists) {
      res.status(404).json({ error: "Not Found", message: "الغرفة غير موجودة" });
      return;
    }
    const data = doc.data()!;
    const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
    res.json({
      id: doc.id,
      ...data,
      owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
      createdAt: data.createdAt?.toDate?.()?.toISOString(),
    });
  } catch (err: any) {
    req.log.error({ err }, "Get room error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الغرفة" });
  }
});

router.post("/:roomId/join", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.ROOMS).doc(req.params.roomId).get();
    if (!doc.exists) {
      res.status(404).json({ error: "Not Found", message: "الغرفة غير موجودة" });
      return;
    }
    const data = doc.data()!;

    await doc.ref.update({ listenerCount: FieldValue.increment(1) });

    res.json({
      room: { id: doc.id, ...data },
      agoraToken: "demo_token",
      channelName: data.agoraChannelName,
    });
  } catch (err: any) {
    req.log.error({ err }, "Join room error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل الانضمام للغرفة" });
  }
});

router.post("/:roomId/leave", requireAuth, async (req: AuthRequest, res) => {
  try {
    const doc = await db.collection(Collections.ROOMS).doc(req.params.roomId).get();
    if (doc.exists) {
      await doc.ref.update({ listenerCount: FieldValue.increment(-1) });
    }
    res.json({ success: true, message: "تم المغادرة" });
  } catch (err: any) {
    req.log.error({ err }, "Leave room error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل المغادرة" });
  }
});

export default router;
