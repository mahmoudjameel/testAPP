import { Router } from "express";
import { db, auth, Collections } from "../lib/firebase.js";
import { generateId, formatUser, now } from "../lib/helpers.js";
import { requireAuth, AuthRequest } from "../middlewares/auth.js";
import { FieldValue } from "firebase-admin/firestore";

const router = Router();

// Register new user (after Firebase Auth signup)
router.post("/register", async (req, res) => {
  try {
    const { displayName, gender, birthdate, country, email, phone, firebaseUid, bio, interests } = req.body;

    if (!displayName || !gender || !birthdate || !country) {
      res.status(400).json({ error: "Bad Request", message: "المعلومات الأساسية مطلوبة" });
      return;
    }

    // Check if user with this firebaseUid already exists
    if (firebaseUid) {
      const existing = await db.collection(Collections.USERS)
        .where("firebaseUid", "==", firebaseUid)
        .limit(1)
        .get();
      if (!existing.empty) {
        const doc = existing.docs[0];
        res.status(200).json({ user: formatUser(doc.data(), doc.id), alreadyExists: true });
        return;
      }
    }

    const userId = generateId();
    const userData = {
      displayName,
      gender,
      birthdate,
      country,
      email: email || null,
      phone: phone || null,
      firebaseUid: firebaseUid || null,
      bio: bio || null,
      interests: interests || [],
      photos: [],
      isVerified: false,
      isOnline: true,
      lastSeen: FieldValue.serverTimestamp(),
      vipLevel: "none",
      coins: 100, // Welcome bonus
      pearls: 0,
      diamonds: 0,
      level: 1,
      chatLevel: 0,
      isBanned: false,
      isShadowBanned: false,
      role: "user",
      agencyId: null,
      fcmToken: null,
      dailyLikesUsed: 0,
      dailySuperLikesUsed: 0,
      createdAt: FieldValue.serverTimestamp(),
      updatedAt: FieldValue.serverTimestamp(),
    };

    await db.collection(Collections.USERS).doc(userId).set(userData);

    res.status(201).json({
      user: { id: userId, ...userData, createdAt: new Date().toISOString() },
      message: "تم إنشاء الحساب بنجاح",
    });
  } catch (err: any) {
    req.log.error({ err }, "Register error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل إنشاء الحساب" });
  }
});

// Login - verify Firebase ID token and return user data
router.post("/login", async (req, res) => {
  try {
    const { firebaseToken, email, phone } = req.body;

    if (firebaseToken) {
      // Firebase Auth token verification
      try {
        const decoded = await auth.verifyIdToken(firebaseToken);
        const snap = await db.collection(Collections.USERS)
          .where("firebaseUid", "==", decoded.uid)
          .limit(1)
          .get();

        if (!snap.empty) {
          const doc = snap.docs[0];
          const userData = doc.data();
          if (userData.isBanned) {
            res.status(403).json({ error: "Forbidden", message: "الحساب محظور" });
            return;
          }
          await doc.ref.update({ isOnline: true, lastSeen: FieldValue.serverTimestamp() });
          res.json({ user: formatUser(userData, doc.id), firebaseUid: decoded.uid });
          return;
        }
      } catch {
        // Token verification failed
      }
    }

    // Admin login (email-based, for dashboard)
    if (email) {
      const snap = await db.collection(Collections.USERS)
        .where("email", "==", email)
        .limit(1)
        .get();

      if (!snap.empty) {
        const doc = snap.docs[0];
        const userData = doc.data();
        if (userData.isBanned) {
          res.status(403).json({ error: "Forbidden", message: "الحساب محظور" });
          return;
        }
        if (!["admin", "super_admin", "moderator"].includes(userData.role)) {
          res.status(403).json({ error: "Forbidden", message: "غير مصرح بالوصول للوحة التحكم" });
          return;
        }
        await doc.ref.update({ isOnline: true, lastSeen: FieldValue.serverTimestamp() });
        res.json({ user: formatUser(userData, doc.id) });
        return;
      }
    }

    res.status(401).json({ error: "Unauthorized", message: "بيانات الدخول غير صحيحة" });
  } catch (err: any) {
    req.log.error({ err }, "Login error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تسجيل الدخول" });
  }
});

router.post("/logout", requireAuth, async (req: AuthRequest, res) => {
  try {
    await db.collection(Collections.USERS).doc(req.userId!).update({
      isOnline: false,
      lastSeen: FieldValue.serverTimestamp(),
    });
    res.json({ success: true, message: "تم تسجيل الخروج" });
  } catch (err: any) {
    req.log.error({ err }, "Logout error");
    res.status(500).json({ error: "Internal Server Error", message: "فشل تسجيل الخروج" });
  }
});

router.post("/verify-otp", async (req, res) => {
  // OTP handled by Firebase Phone Auth on frontend. Backend just confirms registration.
  const { firebaseUid, phone } = req.body;
  res.json({ success: true, message: "تم التحقق بواسطة Firebase Auth" });
});

router.post("/refresh", async (req, res) => {
  // With Firebase, token refresh is handled by the Firebase SDK on the client
  res.json({ success: true, message: "استخدم Firebase Auth لتجديد الرمز" });
});

export default router;
