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

    const snap = await db.collection(Collections.LIVESTREAMS)
      .where("isLive", "==", true)
      .orderBy("viewerCount", "desc")
      .limit(limit)
      .get();

    const streams = await Promise.all(snap.docs.map(async (doc) => {
      const data = doc.data();
      const streamerDoc = await db.collection(Collections.USERS).doc(data.streamerId).get();
      return {
        id: doc.id,
        title: data.title,
        streamer: streamerDoc.exists ? formatUser(streamerDoc.data(), streamerDoc.id) : null,
        thumbnailUrl: data.thumbnailUrl,
        viewerCount: data.viewerCount || 0,
        giftsReceived: data.giftsReceived || 0,
        isLive: true,
        channelName: data.channelName,
        startedAt: data.startedAt?.toDate?.()?.toISOString(),
      };
    }));

    const total = (await db.collection(Collections.LIVESTREAMS).where("isLive", "==", true).count().get()).data().count;
    res.json({ streams, meta: { total, page, limit, totalPages: Math.ceil(total / limit) } });
  } catch (err: any) {
    req.log.error({ err }, "Get livestreams error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل جلب البث المباشر" });
  }
});

router.post("/start", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { title, thumbnailUrl } = req.body;
    if (!title) {
      res.status(400).json({ error: "Bad Request", message: "عنوان البث مطلوب" });
      return;
    }

    const streamId = generateId();
    const channelName = `live_${streamId.replace(/-/g, "").substring(0, 16)}`;

    await db.collection(Collections.LIVESTREAMS).doc(streamId).set({
      title,
      streamerId: req.userId,
      thumbnailUrl: thumbnailUrl || null,
      viewerCount: 0,
      giftsReceived: 0,
      isLive: true,
      agoraToken: "demo_agora_token",
      channelName,
      startedAt: FieldValue.serverTimestamp(),
      endedAt: null,
    });

    const streamerDoc = await db.collection(Collections.USERS).doc(req.userId!).get();
    res.json({
      id: streamId,
      title,
      streamer: streamerDoc.exists ? formatUser(streamerDoc.data(), streamerDoc.id) : null,
      viewerCount: 0,
      giftsReceived: 0,
      isLive: true,
      agoraToken: "demo_agora_token",
      channelName,
      startedAt: new Date().toISOString(),
    });
  } catch (err: any) {
    req.log.error({ err }, "Start livestream error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل بدء البث المباشر" });
  }
});

router.post("/:streamId/end", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.collection(Collections.LIVESTREAMS).doc(req.params.streamId).update({
      isLive: false,
      endedAt: FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "تم إنهاء البث المباشر" });
  } catch (err: any) {
    req.log.error({ err }, "End livestream error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنهاء البث المباشر" });
  }
});

export default router;
