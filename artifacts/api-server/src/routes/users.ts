import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable, profileVisitsTable, blocksTable } from "@workspace/db/schema";
import { eq, and, not, ilike, desc, count, sql } from "drizzle-orm";
import { generateId, formatUser, paginate, paginationMeta } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.get("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    res.json(formatUser(req.user!));
  } catch (err) {
    req.log.error({ err }, "Get profile error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to get profile" });
  }
});

router.put("/me", requireAuth, async (req: AuthRequest, res) => {
  try {
    const { displayName, bio, interests, country, latitude, longitude, photos } = req.body;

    const [updated] = await db.update(usersTable)
      .set({
        ...(displayName && { displayName }),
        ...(bio !== undefined && { bio }),
        ...(interests && { interests }),
        ...(country && { country }),
        ...(latitude !== undefined && { latitude }),
        ...(longitude !== undefined && { longitude }),
        ...(photos && { photos }),
        updatedAt: new Date(),
      })
      .where(eq(usersTable.id, req.userId!))
      .returning();

    res.json(formatUser(updated));
  } catch (err) {
    req.log.error({ err }, "Update profile error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to update profile" });
  }
});

router.get("/discover", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const { offset } = paginate(page, limit);
    const gender = req.query.gender as string;
    const country = req.query.country as string;
    const vipOnly = req.query.vipOnly === "true";

    const conditions = [
      not(eq(usersTable.id, req.userId!)),
      eq(usersTable.isBanned, false),
    ];

    if (gender && gender !== "all") {
      conditions.push(eq(usersTable.gender, gender as any));
    }
    if (country) {
      conditions.push(eq(usersTable.country, country));
    }
    if (vipOnly) {
      conditions.push(not(eq(usersTable.vipLevel, "none")));
    }

    const users = await db.select().from(usersTable)
      .where(and(...conditions))
      .orderBy(desc(usersTable.isOnline), desc(usersTable.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db.select({ total: count() }).from(usersTable)
      .where(and(...conditions));

    res.json({
      users: users.map(formatUser),
      meta: paginationMeta(total, page, limit),
    });
  } catch (err) {
    req.log.error({ err }, "Discover error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to discover users" });
  }
});

router.get("/visitors", requireAuth, async (req: AuthRequest, res) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 20;
    const { offset } = paginate(page, limit);

    const visits = await db.select({
      visitor: usersTable,
      visitedAt: profileVisitsTable.createdAt,
    })
      .from(profileVisitsTable)
      .innerJoin(usersTable, eq(usersTable.id, profileVisitsTable.visitorId))
      .where(eq(profileVisitsTable.visitedId, req.userId!))
      .orderBy(desc(profileVisitsTable.createdAt))
      .limit(limit)
      .offset(offset);

    const [{ total }] = await db.select({ total: count() })
      .from(profileVisitsTable)
      .where(eq(profileVisitsTable.visitedId, req.userId!));

    res.json({
      users: visits.map(v => formatUser(v.visitor)),
      meta: paginationMeta(total, page, limit),
    });
  } catch (err) {
    req.log.error({ err }, "Visitors error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to get visitors" });
  }
});

router.get("/:userId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.id, req.params.userId),
    });

    if (!user) {
      res.status(404).json({ error: "Not Found", message: "User not found" });
      return;
    }

    res.json(formatUser(user));
  } catch (err) {
    req.log.error({ err }, "Get user error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to get user" });
  }
});

router.post("/:userId/visit", requireAuth, async (req: AuthRequest, res) => {
  try {
    if (req.params.userId === req.userId) {
      res.json({ success: true });
      return;
    }

    await db.insert(profileVisitsTable).values({
      id: generateId(),
      visitorId: req.userId!,
      visitedId: req.params.userId,
    });

    res.json({ success: true, message: "Visit recorded" });
  } catch (err) {
    req.log.error({ err }, "Visit error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to record visit" });
  }
});

router.post("/block/:userId", requireAuth, async (req: AuthRequest, res) => {
  try {
    const existing = await db.query.blocksTable.findFirst({
      where: and(
        eq(blocksTable.blockerId, req.userId!),
        eq(blocksTable.blockedId, req.params.userId),
      ),
    });

    if (!existing) {
      await db.insert(blocksTable).values({
        id: generateId(),
        blockerId: req.userId!,
        blockedId: req.params.userId,
      });
    }

    res.json({ success: true, message: "User blocked" });
  } catch (err) {
    req.log.error({ err }, "Block error");
    res.status(500).json({ error: "Internal Server Error", message: "Failed to block user" });
  }
});

export default router;
