import { v4 as uuidv4 } from "uuid";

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
  if (m < 0 || (m === 0 && now.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function formatUser(user: any) {
  return {
    id: user.id,
    displayName: user.displayName,
    gender: user.gender,
    age: user.birthdate ? calcAge(user.birthdate) : undefined,
    birthdate: user.birthdate,
    country: user.country,
    bio: user.bio,
    photos: user.photos || [],
    interests: user.interests || [],
    isVerified: user.isVerified,
    isOnline: user.isOnline,
    lastSeen: user.lastSeen,
    vipLevel: user.vipLevel || "none",
    coins: user.coins || 0,
    pearls: user.pearls || 0,
    diamonds: user.diamonds || 0,
    level: user.level || 1,
    chatLevel: user.chatLevel || 0,
    isBanned: user.isBanned || false,
    latitude: user.latitude,
    longitude: user.longitude,
    role: user.role || "user",
    agencyId: user.agencyId,
    createdAt: user.createdAt,
  };
}
