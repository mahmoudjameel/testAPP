import { Router } from "express";
import { db, firebaseAvailable as isFirebaseReady } from "../lib/firebase.js";
import { inMemoryStore } from "../lib/store.js";
import type { Request, Response } from "express";

const router = Router();

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Story {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorVipLevel?: string;
  mediaUrl: string;          // image or video URL
  mediaType: "image" | "video";
  caption?: string;
  duration: number;          // seconds (image=5, video=max 30)
  viewedBy: string[];        // array of userIds who viewed
  viewCount: number;
  createdAt: string;
  expiresAt: string;         // 24h after createdAt
}

// ── Firebase helpers ──────────────────────────────────────────────────────────

async function getStoriesFromFirebase(authorIds: string[]): Promise<Story[]> {
  if (!db || !authorIds.length) return [];
  const now = new Date().toISOString();
  const snap = await db.collection("stories")
    .where("authorId", "in", authorIds.slice(0, 10)) // Firestore limit
    .where("expiresAt", ">", now)
    .orderBy("expiresAt")
    .orderBy("createdAt", "desc")
    .get();
  return snap.docs.map(d => ({ id: d.id, ...d.data() } as Story));
}

async function createStoryInFirebase(story: Story): Promise<void> {
  if (!db) return;
  const { id, ...data } = story;
  await db.collection("stories").doc(id).set(data);
}

async function markViewedInFirebase(storyId: string, viewerId: string): Promise<void> {
  if (!db) return;
  await db.collection("stories").doc(storyId).update({
    viewedBy: (db as any).FieldValue?.arrayUnion(viewerId),
    viewCount: (db as any).FieldValue?.increment(1),
  });
}

async function deleteStoryFromFirebase(storyId: string): Promise<void> {
  if (!db) return;
  await db.collection("stories").doc(storyId).delete();
}

// ── GET /api/stories — stories from users I've talked to ─────────────────────
// Query: ?userId=me&contacts=id1,id2,id3
router.get("/", async (req: Request, res: Response) => {
  const { userId, contacts } = req.query as { userId?: string; contacts?: string };
  const now = new Date().toISOString();

  if (!contacts) {
    res.json({ stories: [] });
    return;
  }

  const contactIds: string[] = contacts.split(",").filter(Boolean);

  // Include own stories too
  const authorIds = userId ? [...new Set([userId, ...contactIds])] : contactIds;

  if (isFirebaseReady && db) {
    // Firebase: fetch in batches of 10 (Firestore `in` limit)
    const batches: Story[][] = [];
    for (let i = 0; i < authorIds.length; i += 10) {
      const batch = await getStoriesFromFirebase(authorIds.slice(i, i + 10));
      batches.push(batch);
    }
    const stories = batches.flat().filter(s => s.expiresAt > now);
    res.json({ stories });
    return;
  }

  // In-memory fallback
  const stories = inMemoryStore.getActiveStories(authorIds);
  res.json({ stories });
});

// ── GET /api/stories/my — my own stories ─────────────────────────────────────
router.get("/my", async (req: Request, res: Response) => {
  const userId = (req.headers["x-user-id"] as string) || req.query.userId as string;
  if (!userId) { res.status(400).json({ error: "userId required" }); return; }
  const now = new Date().toISOString();

  if (isFirebaseReady && db) {
    const snap = await db.collection("stories")
      .where("authorId", "==", userId)
      .where("expiresAt", ">", now)
      .orderBy("expiresAt")
      .orderBy("createdAt", "desc")
      .get();
    const stories = snap.docs.map(d => ({ id: d.id, ...d.data() }));
    res.json({ stories });
    return;
  }

  const stories = inMemoryStore.getActiveStories([userId]);
  res.json({ stories });
});

// ── POST /api/stories — create a story ───────────────────────────────────────
router.post("/", async (req: Request, res: Response) => {
  const { authorId, authorName, authorPhoto, authorVipLevel, mediaUrl, mediaType, caption, duration } = req.body;
  if (!authorId || !mediaUrl) {
    res.status(400).json({ error: "authorId and mediaUrl required" });
    return;
  }

  const now = new Date();
  const expires = new Date(now.getTime() + 24 * 60 * 60 * 1000); // 24h

  const story: Story = {
    id: `story_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    authorId,
    authorName: authorName || "مجهول",
    authorPhoto: authorPhoto || "",
    authorVipLevel: authorVipLevel || "none",
    mediaUrl,
    mediaType: mediaType || "image",
    caption: caption || "",
    duration: duration || (mediaType === "video" ? 15 : 5),
    viewedBy: [],
    viewCount: 0,
    createdAt: now.toISOString(),
    expiresAt: expires.toISOString(),
  };

  if (isFirebaseReady && db) {
    await createStoryInFirebase(story);
  } else {
    inMemoryStore.addStory(story);
  }

  res.status(201).json({ story });
});

// ── POST /api/stories/:id/view — mark as viewed ──────────────────────────────
router.post("/:id/view", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { viewerId } = req.body;
  if (!viewerId) { res.status(400).json({ error: "viewerId required" }); return; }

  if (isFirebaseReady && db) {
    await markViewedInFirebase(id, viewerId);
    res.json({ success: true });
    return;
  }

  inMemoryStore.markStoryViewed(id, viewerId);
  res.json({ success: true });
});

// ── DELETE /api/stories/:id ───────────────────────────────────────────────────
router.delete("/:id", async (req: Request, res: Response) => {
  const { id } = req.params;
  const { authorId } = req.body;

  if (isFirebaseReady && db) {
    const doc = await db.collection("stories").doc(id).get();
    if (!doc.exists) { res.status(404).json({ error: "not found" }); return; }
    const data = doc.data() as Story;
    if (data.authorId !== authorId) { res.status(403).json({ error: "forbidden" }); return; }
    await deleteStoryFromFirebase(id);
    res.json({ success: true });
    return;
  }

  inMemoryStore.deleteStory(id, authorId || "");
  res.json({ success: true });
});

export default router;
