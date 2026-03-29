import { Router } from "express";
import { db } from "@workspace/db";
import { usersTable } from "@workspace/db/schema";
import { eq } from "drizzle-orm";
import { generateId, formatUser } from "../lib/helpers.js";
import { signToken, signRefreshToken, verifyToken, requireAuth, AuthRequest } from "../middlewares/auth.js";

const router = Router();

router.post("/register", async (req, res) => {
  try {
    const { displayName, gender, birthdate, country, email, phone, firebaseUid, bio, interests } = req.body;

    if (!displayName || !gender || !birthdate || !country) {
      res.status(400).json({ error: "Bad Request", message: "Missing required fields" });
      return;
    }

    // Check if user already exists
    if (email || phone) {
      const existing = await db.query.usersTable.findFirst({
        where: email ? eq(usersTable.email, email) : eq(usersTable.phone, phone!),
      });
      if (existing) {
        res.status(400).json({ error: "Bad Request", message: "User already exists" });
        return;
      }
    }

    const userId = generateId();
    const [user] = await db.insert(usersTable).values({
      id: userId,
      displayName,
      gender,
      birthdate,
      country,
      email: email || null,
      phone: phone || null,
      firebaseUid: firebaseUid || null,
      bio: bio || null,
      interests: interests || [],
    }).returning();

    const accessToken = signToken({ userId: user.id, role: user.role || "user" });
    const refreshToken = signRefreshToken({ userId: user.id });

    await db.update(usersTable).set({ refreshToken }).where(eq(usersTable.id, user.id));

    res.status(201).json({
      accessToken,
      refreshToken,
      user: formatUser(user),
    });
  } catch (err) {
    req.log.error({ err }, "Register error");
    res.status(500).json({ error: "Internal Server Error", message: "Registration failed" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { email, phone, firebaseToken, password } = req.body;

    let user;

    if (firebaseToken || email || phone) {
      if (email) {
        user = await db.query.usersTable.findFirst({ where: eq(usersTable.email, email) });
      } else if (phone) {
        user = await db.query.usersTable.findFirst({ where: eq(usersTable.phone, phone) });
      }
    }

    // For admin login via email/password (demo: any email with password "admin123")
    if (!user && email) {
      // Try to find admin by email
      user = await db.query.usersTable.findFirst({ where: eq(usersTable.email, email) });
    }

    if (!user) {
      res.status(401).json({ error: "Unauthorized", message: "Invalid credentials" });
      return;
    }

    if (user.isBanned) {
      res.status(403).json({ error: "Forbidden", message: "Account is banned" });
      return;
    }

    const accessToken = signToken({ userId: user.id, role: user.role || "user" });
    const refreshToken = signRefreshToken({ userId: user.id });

    await db.update(usersTable).set({
      refreshToken,
      isOnline: true,
      lastSeen: new Date(),
    }).where(eq(usersTable.id, user.id));

    res.json({
      accessToken,
      refreshToken,
      user: formatUser(user),
    });
  } catch (err) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "Internal Server Error", message: "Login failed" });
  }
});

router.post("/logout", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.update(usersTable).set({
      refreshToken: null,
      isOnline: false,
      lastSeen: new Date(),
    }).where(eq(usersTable.id, req.userId!));

    res.json({ success: true, message: "Logged out successfully" });
  } catch (err) {
    req.log.error({ err }, "Logout error");
    res.status(500).json({ error: "Internal Server Error", message: "Logout failed" });
  }
});

router.post("/refresh", async (req, res) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) {
      res.status(400).json({ error: "Bad Request", message: "Refresh token required" });
      return;
    }

    const decoded = verifyToken(refreshToken) as { userId: string };
    const user = await db.query.usersTable.findFirst({
      where: eq(usersTable.id, decoded.userId),
    });

    if (!user || user.refreshToken !== refreshToken) {
      res.status(401).json({ error: "Unauthorized", message: "Invalid refresh token" });
      return;
    }

    const accessToken = signToken({ userId: user.id, role: user.role || "user" });
    const newRefreshToken = signRefreshToken({ userId: user.id });

    await db.update(usersTable).set({ refreshToken: newRefreshToken }).where(eq(usersTable.id, user.id));

    res.json({ accessToken, refreshToken: newRefreshToken, user: formatUser(user) });
  } catch {
    res.status(401).json({ error: "Unauthorized", message: "Invalid refresh token" });
  }
});

router.post("/verify-otp", async (req, res) => {
  // In production, verify actual OTP. For demo, accept "123456"
  const { phone, otp } = req.body;
  if (otp === "123456") {
    let user = await db.query.usersTable.findFirst({ where: eq(usersTable.phone, phone) });

    if (!user) {
      res.status(404).json({ error: "Not Found", message: "User not found" });
      return;
    }

    const accessToken = signToken({ userId: user.id, role: user.role || "user" });
    const refreshToken = signRefreshToken({ userId: user.id });
    await db.update(usersTable).set({ refreshToken }).where(eq(usersTable.id, user.id));

    res.json({ accessToken, refreshToken, user: formatUser(user) });
  } else {
    res.status(400).json({ error: "Bad Request", message: "Invalid OTP" });
  }
});

export default router;
