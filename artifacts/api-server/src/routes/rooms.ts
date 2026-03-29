import { Router } from "express";
import { db, Collections, firebaseAvailable } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";
import { store } from "../lib/store.js";

const router = Router();

function storeRoomToResponse(r: ReturnType<typeof store.getRoom>) {
  if (!r) return null;
  return {
    id: r.id, name: r.name, description: r.description, coverImage: r.coverImage,
    category: r.category, isPrivate: r.isPrivate, isLive: r.isLive,
    listenerCount: r.listenerCount, totalGiftsReceived: r.totalGiftsReceived,
    theme: r.theme, maxSeats: r.maxSeats, createdAt: r.createdAt,
    owner: { displayName: r.ownerName, photos: [r.ownerPhoto] },
    seats: r.seats.map(s => ({
      seatNumber: s.seatNumber, isMuted: s.isMuted, isLocked: s.isLocked,
      user: s.userId ? { displayName: s.userName, photos: [s.userPhoto] } : null,
    })),
  };
}

// GET /api/rooms — public (no auth) for mobile app browsing
router.get("/", async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    const category = req.query.category as string | undefined;
    const rooms = store.getRooms(category).map(storeRoomToResponse);
    return res.json({ rooms, meta: { total: rooms.length, page: 1, limit: 50, totalPages: 1 } });
  }

  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;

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
        id: doc.id, name: data.name, description: data.description, coverImage: data.coverImage,
        owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
        category: data.category, isPrivate: data.isPrivate, seats,
        listenerCount: data.listenerCount || 0, totalGiftsReceived: data.totalGiftsReceived || 0,
        theme: data.theme, maxSeats: data.maxSeats,
        createdAt: data.createdAt?.toDate?.()?.toISOString(), isLive: data.isLive,
      };
    }));

    const total = (await db.collection(Collections.ROOMS).where("isLive", "==", true).count().get()).data().count;
    res.json({ rooms, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err: any) {
    // Firestore unavailable — fall back to store
    const category = req.query.category as string | undefined;
    const rooms = store.getRooms(category).map(storeRoomToResponse);
    res.json({ rooms, meta: { total: rooms.length, page: 1, limit: 50, totalPages: 1 } });
  }
});

// GET /api/rooms/:id
router.get("/:id", async (req, res) => {
  if (!firebaseAvailable) {
    const room = store.getRoom(req.params.id);
    if (!room) return res.status(404).json({ error: "Room not found" });
    return res.json(storeRoomToResponse(room));
  }
  try {
    const doc = await db.collection(Collections.ROOMS).doc(req.params.id).get();
    if (!doc.exists) {
      const storeRoom = store.getRoom(req.params.id);
      if (storeRoom) return res.json(storeRoomToResponse(storeRoom));
      return res.status(404).json({ error: "Room not found" });
    }
    const data = doc.data()!;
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
    res.json({
      id: doc.id, name: data.name, description: data.description,
      owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
      category: data.category, isPrivate: data.isPrivate, seats,
      listenerCount: data.listenerCount || 0, totalGiftsReceived: data.totalGiftsReceived || 0,
      theme: data.theme, maxSeats: data.maxSeats,
      createdAt: data.createdAt?.toDate?.()?.toISOString(), isLive: data.isLive,
    });
  } catch {
    const storeRoom = store.getRoom(req.params.id);
    if (storeRoom) return res.json(storeRoomToResponse(storeRoom));
    res.status(404).json({ error: "Room not found" });
  }
});

// POST /api/rooms — create room
router.post("/", requireAuth, async (req: AuthRequest, res) => {
  const { name, description, category, isPrivate, maxSeats, theme } = req.body;
  if (!name || !category) return res.status(400).json({ error: "name and category are required" });

  const userId = req.userId!;
  const user = req.user;

  if (!firebaseAvailable) {
    const room = store.createRoom({
      name, description: description || "", category, isPrivate: !!isPrivate,
      isLive: true, listenerCount: 1, totalGiftsReceived: 0, theme: theme || "galaxy",
      maxSeats: maxSeats || 6, ownerId: userId, ownerName: user?.displayName || "مستخدم",
      ownerPhoto: user?.photos?.[0] || "",
      seats: Array.from({ length: maxSeats || 6 }, (_, i) => ({
        seatNumber: i + 1, isMuted: false, isLocked: false,
        ...(i === 0 ? { userId, userName: user?.displayName, userPhoto: user?.photos?.[0] } : {}),
      })),
    });
    return res.status(201).json(storeRoomToResponse(room));
  }

  try {
    const roomId = generateId("room");
    await db.collection(Collections.ROOMS).doc(roomId).set({
      name, description: description || "", category, isPrivate: !!isPrivate, isLive: true,
      listenerCount: 1, totalGiftsReceived: 0, theme: theme || "galaxy",
      maxSeats: maxSeats || 6, ownerId: userId, createdAt: FieldValue.serverTimestamp(),
    });

    const seats = Array.from({ length: maxSeats || 6 }, (_, i) => ({
      seatNumber: i + 1, roomId, userId: i === 0 ? userId : null, isMuted: false, isLocked: false,
    }));
    await Promise.all(seats.map(s => db.collection(Collections.ROOM_SEATS).add(s)));

    res.status(201).json({ id: roomId, name, description, category, isPrivate, isLive: true, listenerCount: 1, maxSeats, theme, seats });
  } catch (err: any) {
    req.log.error({ err }, "Create room error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنشاء الغرفة" });
  }
});

// PATCH /api/rooms/:id
router.patch("/:id", requireAuth, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    const updated = store.updateRoom(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Room not found" });
    return res.json(storeRoomToResponse(updated));
  }
  try {
    await db.collection(Collections.ROOMS).doc(req.params.id).update({ ...req.body });
    res.json({ id: req.params.id, ...req.body });
  } catch {
    const updated = store.updateRoom(req.params.id, req.body);
    if (!updated) return res.status(404).json({ error: "Room not found" });
    res.json(storeRoomToResponse(updated));
  }
});

// DELETE /api/rooms/:id
router.delete("/:id", requireAuth, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    const deleted = store.deleteRoom(req.params.id);
    if (!deleted) return res.status(404).json({ error: "Room not found" });
    return res.json({ success: true });
  }
  try {
    await db.collection(Collections.ROOMS).doc(req.params.id).update({ isLive: false });
    res.json({ success: true });
  } catch {
    store.deleteRoom(req.params.id);
    res.json({ success: true });
  }
});

export default router;
