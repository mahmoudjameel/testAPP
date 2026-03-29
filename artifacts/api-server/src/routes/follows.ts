import { Router } from "express";
import { db, firebaseAvailable as isFirebaseReady } from "../lib/firebase.js";
import { inMemoryStore } from "../lib/store.js";
import type { Request, Response } from "express";

const router = Router();

// ── GET /api/follows/:userId/following ────────────────────────────────────────
router.get("/:userId/following", async (req: Request, res: Response) => {
  const { userId } = req.params;

  if (isFirebaseReady && db) {
    const snap = await db.collection("follows")
      .where("followerId", "==", userId).get();
    const following = snap.docs.map(d => d.data().followingId as string);
    res.json({ following });
    return;
  }

  res.json({ following: inMemoryStore.getFollowing(userId) });
});

// ── GET /api/follows/:userId/followers ────────────────────────────────────────
router.get("/:userId/followers", async (req: Request, res: Response) => {
  const { userId } = req.params;

  if (isFirebaseReady && db) {
    const snap = await db.collection("follows")
      .where("followingId", "==", userId).get();
    const followers = snap.docs.map(d => d.data().followerId as string);
    res.json({ followers });
    return;
  }

  res.json({ followers: inMemoryStore.getFollowers(userId) });
});

// ── GET /api/follows/:userId/counts ───────────────────────────────────────────
router.get("/:userId/counts", async (req: Request, res: Response) => {
  const { userId } = req.params;

  if (isFirebaseReady && db) {
    const [followingSnap, followersSnap] = await Promise.all([
      db.collection("follows").where("followerId", "==", userId).get(),
      db.collection("follows").where("followingId", "==", userId).get(),
    ]);
    res.json({ following: followingSnap.size, followers: followersSnap.size });
    return;
  }

  res.json({
    following: inMemoryStore.getFollowing(userId).length,
    followers: inMemoryStore.getFollowers(userId).length,
  });
});

// ── POST /api/follows — follow a user ────────────────────────────────────────
router.post("/", async (req: Request, res: Response) => {
  const { followerId, followingId } = req.body;
  if (!followerId || !followingId) {
    res.status(400).json({ error: "followerId and followingId required" });
    return;
  }
  if (followerId === followingId) {
    res.status(400).json({ error: "Cannot follow yourself" });
    return;
  }

  if (isFirebaseReady && db) {
    const docId = `${followerId}_${followingId}`;
    await db.collection("follows").doc(docId).set({
      followerId, followingId, createdAt: new Date().toISOString(),
    });
    res.json({ success: true, action: "followed" });
    return;
  }

  inMemoryStore.follow(followerId, followingId);
  res.json({ success: true, action: "followed" });
});

// ── DELETE /api/follows — unfollow a user ────────────────────────────────────
router.delete("/", async (req: Request, res: Response) => {
  const { followerId, followingId } = req.body;
  if (!followerId || !followingId) {
    res.status(400).json({ error: "followerId and followingId required" });
    return;
  }

  if (isFirebaseReady && db) {
    const docId = `${followerId}_${followingId}`;
    await db.collection("follows").doc(docId).delete();
    res.json({ success: true, action: "unfollowed" });
    return;
  }

  inMemoryStore.unfollow(followerId, followingId);
  res.json({ success: true, action: "unfollowed" });
});

// ── GET /api/follows/check?followerId=&followingId= ───────────────────────────
router.get("/check", async (req: Request, res: Response) => {
  const { followerId, followingId } = req.query as { followerId?: string; followingId?: string };
  if (!followerId || !followingId) {
    res.json({ isFollowing: false });
    return;
  }

  if (isFirebaseReady && db) {
    const docId = `${followerId}_${followingId}`;
    const doc = await db.collection("follows").doc(docId).get();
    res.json({ isFollowing: doc.exists });
    return;
  }

  const following = inMemoryStore.getFollowing(followerId);
  res.json({ isFollowing: following.includes(followingId) });
});

export default router;
