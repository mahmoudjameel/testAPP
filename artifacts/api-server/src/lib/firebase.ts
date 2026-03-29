import { initializeApp, getApps, cert, App } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { getMessaging } from "firebase-admin/messaging";
import { logger } from "./logger.js";

let app: App;
export let firebaseAvailable = false;

const projectId = process.env.FIREBASE_PROJECT_ID;

if (!projectId) {
  throw new Error("FIREBASE_PROJECT_ID is required");
}

if (!getApps().length) {
  const serviceAccountJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;

  if (serviceAccountJson) {
    try {
      const serviceAccount = JSON.parse(serviceAccountJson);
      app = initializeApp({ credential: cert(serviceAccount), projectId });
      firebaseAvailable = true;
      logger.info("Firebase initialized with service account");
    } catch {
      logger.warn("Invalid FIREBASE_SERVICE_ACCOUNT_JSON, using in-memory store");
      app = initializeApp({ projectId });
    }
  } else {
    app = initializeApp({ projectId });
    logger.info("Firebase initialized in demo mode (no service account) — using in-memory store");
  }
} else {
  app = getApps()[0]!;
  firebaseAvailable = !!process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
}

export const db = getFirestore(app);
export const auth = getAuth(app);
export const messaging = getMessaging(app);

// Firestore collection helpers
export const Collections = {
  USERS: "users",
  MATCHES: "matches",
  LIKES: "likes",
  CONVERSATIONS: "conversations",
  MESSAGES: "messages",
  ROOMS: "rooms",
  ROOM_SEATS: "roomSeats",
  GIFTS: "gifts",
  GIFT_TRANSACTIONS: "giftTransactions",
  COIN_PACKAGES: "coinPackages",
  TRANSACTIONS: "transactions",
  VIP_PLANS: "vipPlans",
  VIP_SUBSCRIPTIONS: "vipSubscriptions",
  LIVESTREAMS: "livestreams",
  REPORTS: "reports",
  AGENCIES: "agencies",
  AGENCY_MEMBERS: "agencyMembers",
  NOTIFICATIONS: "notifications",
  GAMES: "games",
  GAME_INVITES: "gameInvites",
  BLOCKS: "blocks",
  PROFILE_VISITS: "profileVisits",
  ADMIN_SETTINGS: "adminSettings",
} as const;

export { app as firebaseApp };
