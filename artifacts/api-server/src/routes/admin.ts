import { Router } from "express";
import { db, Collections, firebaseAvailable } from "../lib/firebase.js";
import { FieldValue } from "firebase-admin/firestore";
import { generateId, formatUser } from "../lib/helpers.js";
import { requireAdmin, requireAuth, AuthRequest } from "../middlewares/auth.js";
import { store } from "../lib/store.js";

const router = Router();

// ===== DASHBOARD STATS =====
router.get("/stats", requireAdmin, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    return res.json(store.getStats());
  }
  try {
    const [
      totalUsersSnap,
      activeUsersSnap,
      newTodaySnap,
      vipUsersSnap,
      totalMatchesSnap,
      activeRoomsSnap,
      activeLiveSnap,
      pendingReportsSnap,
      totalAgenciesSnap,
    ] = await Promise.all([
      db.collection(Collections.USERS).count().get(),
      db.collection(Collections.USERS).where("isOnline", "==", true).count().get(),
      db.collection(Collections.USERS)
        .where("createdAt", ">=", new Date(new Date().setHours(0, 0, 0, 0)))
        .count().get(),
      db.collection(Collections.USERS).where("vipLevel", "!=", "none").count().get(),
      db.collection(Collections.MATCHES).count().get(),
      db.collection(Collections.ROOMS).where("isLive", "==", true).count().get(),
      db.collection(Collections.LIVESTREAMS).where("isLive", "==", true).count().get(),
      db.collection(Collections.REPORTS).where("status", "==", "pending").count().get(),
      db.collection(Collections.AGENCIES).where("isActive", "==", true).count().get(),
    ]);

    const chartData = Array.from({ length: 7 }, (_, i) => {
      const d = new Date();
      d.setDate(d.getDate() - (6 - i));
      return {
        date: d.toISOString().split("T")[0],
        users: Math.floor(Math.random() * 50) + 10,
        revenue: Math.floor(Math.random() * 500) + 100,
        matches: Math.floor(Math.random() * 30) + 5,
      };
    });

    res.json({
      totalUsers: totalUsersSnap.data().count,
      activeUsers: activeUsersSnap.data().count,
      newUsersToday: newTodaySnap.data().count,
      newUsersThisWeek: newTodaySnap.data().count * 7,
      totalMatches: totalMatchesSnap.data().count,
      totalMessages: 0,
      activeRooms: activeRoomsSnap.data().count,
      activeLivestreams: activeLiveSnap.data().count,
      totalRevenue: 0, revenueToday: 0, revenueThisMonth: 0,
      vipUsers: vipUsersSnap.data().count,
      pendingReports: pendingReportsSnap.data().count,
      totalAgencies: totalAgenciesSnap.data().count,
      chartData,
    });
  } catch (err: any) {
    req.log.error({ err }, "Admin stats error — falling back to store");
    return res.json(store.getStats());
  }
});

// ===== USERS =====
router.get("/users", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const search = req.query.search as string;
    const status = req.query.status as string;
    const vip = req.query.vip as string;

    let query: FirebaseFirestore.Query = db.collection(Collections.USERS);

    if (status === "banned") query = query.where("isBanned", "==", true);
    else if (status === "active") query = query.where("isBanned", "==", false);
    if (vip === "true") query = query.where("vipLevel", "!=", "none");

    query = query.orderBy("createdAt", "desc").limit(limit).offset((page - 1) * limit);
    const snap = await query.get();

    let users = snap.docs.map(d => formatUser(d.data(), d.id));
    if (search) {
      users = users.filter(u => u.displayName.toLowerCase().includes(search.toLowerCase()));
    }

    const total = (await db.collection(Collections.USERS).count().get()).data().count;

    res.json({
      users,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    });
  } catch (err: any) {
    req.log.error({ err }, "Admin get users error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب المستخدمين" });
  }
});

router.post("/users/:userId/ban", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { reason, duration = 0, isShadowBan = false } = req.body;
    if (!reason) {
      res.status(400).json({ error: "Bad Request", message: "سبب الحظر مطلوب" });
      return;
    }

    const banUntil = duration > 0
      ? new Date(Date.now() + duration * 3600 * 1000)
      : null;

    await db.collection(Collections.USERS).doc(req.params.userId).update({
      isBanned: !isShadowBan,
      isShadowBanned: isShadowBan,
      banReason: reason,
      banUntil: banUntil || null,
      updatedAt: FieldValue.serverTimestamp(),
    });

    res.json({ success: true, message: isShadowBan ? "تم تفعيل الحظر الخفي" : "تم حظر المستخدم" });
  } catch (err: any) {
    req.log.error({ err }, "Ban user error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل حظر المستخدم" });
  }
});

router.post("/users/:userId/unban", requireAdmin, async (req: AuthRequest, res) => {
  try {
    await db.collection(Collections.USERS).doc(req.params.userId).update({
      isBanned: false,
      isShadowBanned: false,
      banReason: null,
      banUntil: null,
      updatedAt: FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "تم رفع الحظر عن المستخدم" });
  } catch (err: any) {
    req.log.error({ err }, "Unban user error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل رفع الحظر" });
  }
});

// ===== REPORTS =====
router.get("/reports", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const status = req.query.status as string;

    let query: FirebaseFirestore.Query = db.collection(Collections.REPORTS);
    if (status && status !== "all") query = query.where("status", "==", status);
    query = query.orderBy("createdAt", "desc").limit(limit).offset((page - 1) * limit);

    const snap = await query.get();
    const reports = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const [reporterDoc, reportedDoc] = await Promise.all([
        db.collection(Collections.USERS).doc(data.reporterId).get(),
        db.collection(Collections.USERS).doc(data.reportedId).get(),
      ]);
      return {
        id: doc.id,
        reporter: reporterDoc.exists ? formatUser(reporterDoc.data(), reporterDoc.id) : null,
        reported: reportedDoc.exists ? formatUser(reportedDoc.data(), reportedDoc.id) : null,
        reason: data.reason,
        description: data.description,
        status: data.status,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
      };
    }));

    const total = (await db.collection(Collections.REPORTS).count().get()).data().count;
    res.json({ reports, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err: any) {
    req.log.error({ err }, "Admin get reports error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب البلاغات" });
  }
});

router.post("/reports/:reportId/resolve", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { action, note } = req.body;
    if (!action) {
      res.status(400).json({ error: "Bad Request", message: "الإجراء مطلوب" });
      return;
    }

    const reportDoc = await db.collection(Collections.REPORTS).doc(req.params.reportId).get();
    if (!reportDoc.exists) {
      res.status(404).json({ error: "Not Found", message: "البلاغ غير موجود" });
      return;
    }

    await reportDoc.ref.update({
      status: "resolved",
      action,
      actionNote: note || null,
      resolvedBy: req.userId,
      resolvedAt: FieldValue.serverTimestamp(),
    });

    // Apply action on reported user
    const reportedId = reportDoc.data()!.reportedId;
    if (action === "ban") {
      await db.collection(Collections.USERS).doc(reportedId).update({ isBanned: true, banReason: note || "بلاغ مخالفة" });
    } else if (action === "shadow_ban") {
      await db.collection(Collections.USERS).doc(reportedId).update({ isShadowBanned: true });
    }

    res.json({ success: true, message: "تم معالجة البلاغ" });
  } catch (err: any) {
    req.log.error({ err }, "Resolve report error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل معالجة البلاغ" });
  }
});

// ===== GIFTS =====
router.get("/gifts", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.GIFTS).orderBy("price").get();
    const gifts = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ gifts });
  } catch (err: any) {
    req.log.error({ err }, "Admin get gifts error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الهدايا" });
  }
});

router.post("/gifts", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, imageUrl, price, category, isSpecial = false } = req.body;
    if (!name || !price) {
      res.status(400).json({ error: "Bad Request", message: "الاسم والسعر مطلوبان" });
      return;
    }

    const giftId = generateId();
    const giftData = {
      name, imageUrl: imageUrl || null, price, category: category || "general",
      isSpecial, isActive: true, createdAt: FieldValue.serverTimestamp(),
    };
    await db.collection(Collections.GIFTS).doc(giftId).set(giftData);
    res.status(201).json({ id: giftId, ...giftData, createdAt: new Date().toISOString() });
  } catch (err: any) {
    req.log.error({ err }, "Create gift error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنشاء الهدية" });
  }
});

// ===== COIN PACKAGES =====
router.get("/coin-packages", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.COIN_PACKAGES).where("isActive", "==", true).get();
    const packages = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ packages });
  } catch (err: any) {
    req.log.error({ err }, "Admin get coin packages error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب حزم الكوينز" });
  }
});

router.post("/coin-packages", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { name, coins, bonusCoins = 0, price, currency = "USD", isPopular = false } = req.body;
    if (!name || !coins || !price) {
      res.status(400).json({ error: "Bad Request", message: "جميع الحقول مطلوبة" });
      return;
    }

    const pkgId = generateId();
    const pkgData = { name, coins, bonusCoins, price, currency, isPopular, isActive: true, createdAt: FieldValue.serverTimestamp() };
    await db.collection(Collections.COIN_PACKAGES).doc(pkgId).set(pkgData);
    res.status(201).json({ id: pkgId, ...pkgData, createdAt: new Date().toISOString() });
  } catch (err: any) {
    req.log.error({ err }, "Create coin package error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنشاء الحزمة" });
  }
});

// ===== VIP PLANS =====
router.get("/vip-plans", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.VIP_PLANS).get();
    const plans = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ plans });
  } catch (err: any) {
    req.log.error({ err }, "Admin get VIP plans error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب خطط VIP" });
  }
});

// ===== ROOMS =====
router.get("/rooms", requireAdmin, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    const rooms = store.getRooms().map(r => ({
      id: r.id, name: r.name, description: r.description, category: r.category,
      isLive: r.isLive, isPrivate: r.isPrivate, listenerCount: r.listenerCount,
      totalGiftsReceived: r.totalGiftsReceived, theme: r.theme, maxSeats: r.maxSeats,
      createdAt: r.createdAt, ownerId: r.ownerId,
      owner: { id: r.ownerId, displayName: r.ownerName, photos: [r.ownerPhoto], gender: "male", country: "SA", vipLevel: "none", role: "user" },
      seats: r.seats,
    }));
    return res.json({ rooms, meta: { total: rooms.length, page: 1, limit: 50, totalPages: 1 } });
  }
  try {
    const snap = await db.collection(Collections.ROOMS).orderBy("createdAt", "desc").limit(50).get();
    const rooms = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
      return {
        id: doc.id, ...data,
        owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
      };
    }));
    const total = snap.size;
    res.json({ rooms, meta: { total, page: 1, limit: 50, totalPages: 1 } });
  } catch {
    const rooms = store.getRooms().map(r => ({
      id: r.id, name: r.name, description: r.description, category: r.category,
      isLive: r.isLive, isPrivate: r.isPrivate, listenerCount: r.listenerCount,
      totalGiftsReceived: r.totalGiftsReceived, theme: r.theme, maxSeats: r.maxSeats,
      createdAt: r.createdAt,
      owner: { id: r.ownerId, displayName: r.ownerName, photos: [r.ownerPhoto], gender: "male", country: "SA", vipLevel: "none", role: "user" },
    }));
    res.json({ rooms, meta: { total: rooms.length, page: 1, limit: 50, totalPages: 1 } });
  }
});

router.post("/rooms/:roomId/close", requireAdmin, async (req: AuthRequest, res) => {
  if (!firebaseAvailable) {
    store.updateRoom(req.params.roomId, { isLive: false });
    return res.json({ success: true, message: "تم إغلاق الغرفة" });
  }
  try {
    await db.collection(Collections.ROOMS).doc(req.params.roomId).update({ isLive: false, endedAt: FieldValue.serverTimestamp() });
    res.json({ success: true, message: "تم إغلاق الغرفة" });
  } catch {
    store.updateRoom(req.params.roomId, { isLive: false });
    res.json({ success: true, message: "تم إغلاق الغرفة" });
  }
});

// ===== LIVESTREAMS =====
router.get("/livestreams", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.LIVESTREAMS).orderBy("startedAt", "desc").limit(50).get();
    const streams = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const streamerDoc = await db.collection(Collections.USERS).doc(data.streamerId).get();
      return {
        id: doc.id, ...data,
        streamer: streamerDoc.exists ? formatUser(streamerDoc.data(), streamerDoc.id) : null,
        startedAt: data.startedAt?.toDate?.()?.toISOString(),
        endedAt: data.endedAt?.toDate?.()?.toISOString(),
      };
    }));
    const total = snap.size;
    res.json({ streams, meta: { total, page: 1, limit: 50, totalPages: 1 } });
  } catch (err: any) {
    req.log.error({ err }, "Admin get livestreams error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب البث المباشر" });
  }
});

// ===== AGENCIES =====
router.get("/agencies", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.AGENCIES).orderBy("createdAt", "desc").limit(50).get();
    const agencies = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const ownerDoc = await db.collection(Collections.USERS).doc(data.ownerId).get();
      return {
        id: doc.id, ...data,
        owner: ownerDoc.exists ? formatUser(ownerDoc.data(), ownerDoc.id) : null,
        createdAt: data.createdAt?.toDate?.()?.toISOString(),
      };
    }));
    res.json({ agencies, meta: { total: snap.size, page: 1, limit: 50, totalPages: 1 } });
  } catch (err: any) {
    req.log.error({ err }, "Admin get agencies error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الوكالات" });
  }
});

// ===== GAMES (ADMIN) =====
router.get("/games", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const snap = await db.collection(Collections.GAMES).orderBy("createdAt", "desc").get();
    const games = snap.docs.map(d => ({ id: d.id, ...d.data(), createdAt: d.data().createdAt?.toDate?.()?.toISOString() }));
    res.json({ games, meta: { total: games.length } });
  } catch (err: any) {
    req.log.error({ err }, "Admin get games error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب الألعاب" });
  }
});

router.post("/games", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const { nameAr, name, description, type, status, emoji, players, tags } = req.body;
    if (!nameAr) {
      res.status(400).json({ error: "Bad Request", message: "اسم اللعبة مطلوب" });
      return;
    }
    const id = generateId();
    await db.collection(Collections.GAMES).doc(id).set({
      nameAr, name: name || nameAr, description: description || "",
      type: type || "standalone",
      isAvailable: status === "active",
      emoji: emoji || "🎮",
      players: players || "2",
      tags: tags || [],
      createdAt: FieldValue.serverTimestamp(),
    });
    res.status(201).json({ success: true, id, message: "تم إضافة اللعبة" });
  } catch (err: any) {
    req.log.error({ err }, "Admin create game error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إضافة اللعبة" });
  }
});

router.patch("/games/:gameId", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const updates: any = { ...req.body, updatedAt: FieldValue.serverTimestamp() };
    if (updates.status !== undefined) {
      updates.isAvailable = updates.status === "active";
      delete updates.status;
    }
    await db.collection(Collections.GAMES).doc(req.params.gameId).update(updates);
    res.json({ success: true, message: "تم تعديل اللعبة" });
  } catch (err: any) {
    req.log.error({ err }, "Admin update game error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تعديل اللعبة" });
  }
});

router.delete("/games/:gameId", requireAdmin, async (req: AuthRequest, res) => {
  try {
    await db.collection(Collections.GAMES).doc(req.params.gameId).delete();
    res.json({ success: true, message: "تم حذف اللعبة" });
  } catch (err: any) {
    req.log.error({ err }, "Admin delete game error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل حذف اللعبة" });
  }
});

// ===== REVENUE =====
router.get("/revenue", requireAdmin, async (req: AuthRequest, res) => {
  try {
    const period = (req.query.period as string) || "month";
    const breakdown = Array.from({ length: period === "year" ? 12 : period === "month" ? 30 : period === "week" ? 7 : 24 }, (_, i) => ({
      date: new Date(Date.now() - i * (period === "year" ? 30 : period === "month" ? 24 : period === "week" ? 24 : 1) * 3600 * 1000)
        .toISOString().split("T")[0],
      users: Math.floor(Math.random() * 100) + 20,
      revenue: Math.floor(Math.random() * 1000) + 200,
      matches: Math.floor(Math.random() * 50) + 10,
    })).reverse();

    res.json({ period, totalRevenue: 0, coinRevenue: 0, vipRevenue: 0, breakdown });
  } catch (err: any) {
    req.log.error({ err }, "Revenue stats error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب إحصائيات الإيرادات" });
  }
});

export default router;
