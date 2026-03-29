import { Request, Response, NextFunction } from "express";
import { auth, db, Collections, firebaseAvailable } from "../lib/firebase.js";
import { store } from "../lib/store.js";

export interface AuthRequest extends Request {
  user?: any;
  userId?: string;
  firebaseUid?: string;
}

export async function requireAuth(req: AuthRequest, res: Response, next: NextFunction) {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    res.status(401).json({ error: "Unauthorized", message: "No token provided" });
    return;
  }

  const token = authHeader.substring(7);

  // Special demo admin token (from admin dashboard)
  if (token === "demo_admin_token") {
    const adminUser = store.getUser("admin_1") || {
      id: "admin_1", displayName: "المشرف", gender: "male", role: "admin",
      photos: [], interests: [], isOnline: true, vipLevel: "none",
      isVerified: true, coins: 0, pearls: 0, diamonds: 0, level: 99,
      isBanned: false, createdAt: new Date().toISOString(),
    };
    req.user = adminUser;
    req.userId = "admin_1";
    next();
    return;
  }

  // Demo token: "demo_<userId>" — works when Firebase is unavailable
  if (token.startsWith("demo_")) {
    const userId = token.substring(5);
    const user = store.getUser(userId);
    if (user) {
      req.user = user;
      req.userId = userId;
      next();
      return;
    }
    // Create demo user on the fly
    const demoUser = {
      id: userId, displayName: "مستخدم", gender: "male", age: 25, country: "السعودية",
      bio: "", photos: [], interests: [], isOnline: true, vipLevel: "none",
      isVerified: false, coins: 0, pearls: 0, diamonds: 0, level: 1, role: "user",
      isBanned: false, createdAt: new Date().toISOString(),
    };
    store.users.set(userId, demoUser);
    req.user = demoUser;
    req.userId = userId;
    next();
    return;
  }

  if (!firebaseAvailable) {
    // Try to parse as a base64 userId token (fallback)
    try {
      const parts = token.split(".");
      if (parts.length >= 2) {
        const payload = JSON.parse(Buffer.from(parts[1], "base64url").toString());
        const userId = payload.userId || payload.sub || payload.uid;
        if (userId) {
          const user = store.getUser(userId) || {
            id: userId, displayName: "مستخدم", gender: "male", role: "user",
            photos: [], interests: [], isOnline: true, vipLevel: "none",
            isVerified: false, coins: 0, pearls: 0, diamonds: 0, level: 1,
            isBanned: false, createdAt: new Date().toISOString(),
          };
          req.user = user;
          req.userId = userId;
          next();
          return;
        }
      }
    } catch {
      // ignore
    }
    res.status(401).json({ error: "Unauthorized", message: "Firebase not available and token not recognized" });
    return;
  }

  try {
    // Try Firebase ID token verification
    try {
      const decoded = await auth.verifyIdToken(token);
      const firebaseUid = decoded.uid;

      // First check in-memory store
      let user = store.getUserByFirebaseUid(firebaseUid);
      if (user) {
        if (user.isBanned) {
          res.status(403).json({ error: "Forbidden", message: "Account is banned" });
          return;
        }
        req.user = user;
        req.userId = user.id;
        req.firebaseUid = firebaseUid;
        next();
        return;
      }

      // Then Firestore
      const snap = await db.collection(Collections.USERS)
        .where("firebaseUid", "==", decoded.uid).limit(1).get();

      if (!snap.empty) {
        const userId = snap.docs[0].id;
        const userData = snap.docs[0].data();
        if (userData.isBanned) {
          res.status(403).json({ error: "Forbidden", message: "Account is banned" });
          return;
        }
        req.user = { id: userId, ...userData };
        req.userId = userId;
        req.firebaseUid = firebaseUid;
        next();
        return;
      }
    } catch {
      // Not a Firebase ID token
    }

    // Fallback: custom JWT (admin dashboard)
    try {
      const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
      const userId = payload.userId || payload.sub;
      if (!userId) throw new Error("No userId in token");

      const storeUser = store.getUser(userId);
      if (storeUser) {
        req.user = storeUser;
        req.userId = userId;
        next();
        return;
      }

      const userDoc = await db.collection(Collections.USERS).doc(userId).get();
      if (!userDoc.exists) {
        res.status(401).json({ error: "Unauthorized", message: "User not found" });
        return;
      }
      const userData = userDoc.data()!;
      if (userData.isBanned) {
        res.status(403).json({ error: "Forbidden", message: "Account is banned" });
        return;
      }
      req.user = { id: userId, ...userData };
      req.userId = userId;
      next();
    } catch {
      res.status(401).json({ error: "Unauthorized", message: "Invalid token" });
    }
  } catch (err) {
    res.status(401).json({ error: "Unauthorized", message: "Token verification failed" });
  }
}

export async function requireAdmin(req: AuthRequest, res: Response, next: NextFunction) {
  await requireAuth(req, res, () => {
    if (!req.user || !["admin", "super_admin"].includes(req.user.role)) {
      res.status(403).json({ error: "Forbidden", message: "Admin access required" });
      return;
    }
    next();
  });
}
