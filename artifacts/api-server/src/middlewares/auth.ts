import { Request, Response, NextFunction } from "express";
import { auth, db, Collections } from "../lib/firebase.js";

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

  try {
    let userId: string;
    let firebaseUid: string | undefined;

    // Try Firebase ID token verification first
    try {
      const decoded = await auth.verifyIdToken(token);
      firebaseUid = decoded.uid;
      // Find user by firebaseUid
      const snap = await db.collection(Collections.USERS)
        .where("firebaseUid", "==", decoded.uid)
        .limit(1)
        .get();

      if (!snap.empty) {
        userId = snap.docs[0].id;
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
      // Not a Firebase ID token — try as a custom JWT (admin dashboard)
    }

    // Fallback: treat token as a custom backend token (base64 userId)
    try {
      const payload = JSON.parse(Buffer.from(token.split(".")[1], "base64").toString());
      userId = payload.userId || payload.sub;
      if (!userId) throw new Error("No userId in token");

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
