import { v4 as uuidv4 } from "uuid";
import { FieldValue, Timestamp } from "firebase-admin/firestore";

export { FieldValue, Timestamp };

export function generateId(): string {
  return uuidv4();
}

export function paginate(page: number, limit: number) {
  const offset = (page - 1) * limit;
  return { offset, limit };
}

export function paginationMeta(total: number, page: number, limit: number) {
  return {
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit),
  };
}

export function calcAge(birthdate: string): number {
  const birth = new Date(birthdate);
  const now = new Date();
  let age = now.getFullYear() - birth.getFullYear();
  const m = now.getMonth() - birth.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) age--;
  return age;
}

export function formatUser(data: any, id?: string) {
  const uid = id || data.id || data.uid;
  return {
    id: uid,
    displayName: data.displayName || "",
    gender: data.gender || "male",
    age: data.birthdate ? calcAge(data.birthdate) : undefined,
    birthdate: data.birthdate,
    country: data.country || "",
    bio: data.bio || "",
    photos: data.photos || [],
    interests: data.interests || [],
    isVerified: data.isVerified || false,
    isOnline: data.isOnline || false,
    lastSeen: data.lastSeen?.toDate?.() || data.lastSeen || null,
    vipLevel: data.vipLevel || "none",
    coins: data.coins || 0,
    pearls: data.pearls || 0,
    diamonds: data.diamonds || 0,
    level: data.level || 1,
    chatLevel: data.chatLevel || 0,
    isBanned: data.isBanned || false,
    latitude: data.latitude || null,
    longitude: data.longitude || null,
    role: data.role || "user",
    agencyId: data.agencyId || null,
    createdAt: data.createdAt?.toDate?.() || data.createdAt || null,
  };
}

export function formatDoc(doc: FirebaseFirestore.DocumentSnapshot) {
  if (!doc.exists) return null;
  return { id: doc.id, ...doc.data() };
}

export function serializeDoc(doc: FirebaseFirestore.DocumentSnapshot) {
  if (!doc.exists) return null;
  const data = doc.data()!;
  // Convert Timestamps to ISO strings
  const serialized: Record<string, any> = { id: doc.id };
  for (const [key, val] of Object.entries(data)) {
    if (val && typeof val === "object" && val.constructor?.name === "Timestamp") {
      serialized[key] = (val as Timestamp).toDate().toISOString();
    } else {
      serialized[key] = val;
    }
  }
  return serialized;
}

export function now() {
  return FieldValue.serverTimestamp();
}
