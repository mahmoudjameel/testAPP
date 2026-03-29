/**
 * In-memory data store — used as fallback when Firebase is unavailable.
 * All mutations happen in-place so both mobile app and admin dashboard
 * see the same state within a single server process.
 */

export interface StoreRoom {
  id: string;
  name: string;
  description: string;
  coverImage?: string;
  category: string;
  isPrivate: boolean;
  isLive: boolean;
  listenerCount: number;
  totalGiftsReceived: number;
  theme?: string;
  maxSeats: number;
  ownerId: string;
  ownerName: string;
  ownerPhoto: string;
  seats: StoreSeat[];
  createdAt: string;
}

export interface StoreSeat {
  seatNumber: number;
  userId?: string;
  userName?: string;
  userPhoto?: string;
  isMuted: boolean;
  isLocked: boolean;
}

export interface StoreUser {
  id: string;
  displayName: string;
  gender: string;
  age?: number;
  country?: string;
  bio?: string;
  photos: string[];
  interests: string[];
  isOnline: boolean;
  vipLevel: string;
  isVerified: boolean;
  coins: number;
  pearls: number;
  diamonds: number;
  level: number;
  role: string;
  isBanned: boolean;
  createdAt: string;
  firebaseUid?: string;
}

export interface StoreNotification {
  id: string;
  userId: string;
  type: "match" | "like" | "gift" | "message" | "visitor" | "system";
  title: string;
  body: string;
  isRead: boolean;
  data?: Record<string, any>;
  fromUserId?: string;
  createdAt: string;
}

export interface StoreGift {
  id: string;
  name: string;
  emoji: string;
  price: number;
  category: "basic" | "special" | "luxury" | "premium";
  isActive: boolean;
  sortOrder: number;
  createdAt: string;
}

export interface StoreStory {
  id: string;
  authorId: string;
  authorName: string;
  authorPhoto: string;
  authorVipLevel?: string;
  mediaUrl: string;
  mediaType: "image" | "video";
  caption?: string;
  duration: number;
  viewedBy: string[];
  viewCount: number;
  createdAt: string;
  expiresAt: string;
}

// ── Seed data ──────────────────────────────────────────────────────────────

const seedRooms: StoreRoom[] = [
  {
    id: "room_1", name: "غرفة الروح الموسيقية 🎵", description: "موسيقى عربية أصيلة ومنوعات",
    category: "music", isPrivate: false, isLive: true, listenerCount: 128,
    totalGiftsReceived: 5400, theme: "galaxy", maxSeats: 8,
    ownerId: "user_1", ownerName: "أحمد محمد", ownerPhoto: "https://picsum.photos/60?random=77",
    seats: [
      { seatNumber: 1, userId: "user_1", userName: "أحمد", userPhoto: "https://picsum.photos/40?random=77", isMuted: false, isLocked: false },
      { seatNumber: 2, userId: "user_2", userName: "سارة", userPhoto: "https://picsum.photos/40?random=11", isMuted: false, isLocked: false },
      { seatNumber: 3, isMuted: false, isLocked: false },
      { seatNumber: 4, isMuted: false, isLocked: true },
    ],
    createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "room_2", name: "نقاشات المساء ☕", description: "تبادل الأفكار والآراء بأجواء هادئة",
    category: "talk", isPrivate: false, isLive: true, listenerCount: 45,
    totalGiftsReceived: 1200, theme: "ocean", maxSeats: 6,
    ownerId: "user_3", ownerName: "نور علي", ownerPhoto: "https://picsum.photos/60?random=22",
    seats: [
      { seatNumber: 1, userId: "user_3", userName: "نور", userPhoto: "https://picsum.photos/40?random=22", isMuted: false, isLocked: false },
      { seatNumber: 2, isMuted: false, isLocked: false },
      { seatNumber: 3, isMuted: false, isLocked: false },
    ],
    createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "room_3", name: "كرة القدم تشغل الدنيا ⚽", description: "تحليل مباريات وأخبار الملاعب",
    category: "sports", isPrivate: false, isLive: true, listenerCount: 256,
    totalGiftsReceived: 8900, theme: "sunset", maxSeats: 12,
    ownerId: "user_5", ownerName: "محمد خالد", ownerPhoto: "https://picsum.photos/60?random=88",
    seats: [
      { seatNumber: 1, userId: "user_5", userName: "محمد", userPhoto: "https://picsum.photos/40?random=88", isMuted: false, isLocked: false },
      { seatNumber: 2, userId: "user_6", userName: "عمر", userPhoto: "https://picsum.photos/40?random=99", isMuted: true, isLocked: false },
      { seatNumber: 3, isMuted: false, isLocked: false },
    ],
    createdAt: new Date(Date.now() - 1800000).toISOString(),
  },
  {
    id: "room_4", name: "حفلة الديسكو 🪩", description: "موسيقى إلكترونية وأغاني حماسية",
    category: "entertainment", isPrivate: false, isLive: true, listenerCount: 89,
    totalGiftsReceived: 3200, theme: "neon", maxSeats: 8,
    ownerId: "user_7", ownerName: "ريم الشهري", ownerPhoto: "https://picsum.photos/60?random=33",
    seats: [
      { seatNumber: 1, userId: "user_7", userName: "ريم", userPhoto: "https://picsum.photos/40?random=33", isMuted: false, isLocked: false },
      { seatNumber: 2, userId: "user_8", userName: "لمى", userPhoto: "https://picsum.photos/40?random=44", isMuted: false, isLocked: false },
      { seatNumber: 3, isMuted: false, isLocked: false },
      { seatNumber: 4, isMuted: false, isLocked: false },
    ],
    createdAt: new Date(Date.now() - 900000).toISOString(),
  },
  {
    id: "room_5", name: "درس القرآن الكريم 📖", description: "تلاوة وتفسير وذكر",
    category: "religious", isPrivate: false, isLive: true, listenerCount: 312,
    totalGiftsReceived: 0, theme: "desert", maxSeats: 6,
    ownerId: "user_9", ownerName: "الشيخ عبدالله", ownerPhoto: "https://picsum.photos/60?random=55",
    seats: [
      { seatNumber: 1, userId: "user_9", userName: "عبدالله", userPhoto: "https://picsum.photos/40?random=55", isMuted: false, isLocked: false },
      { seatNumber: 2, isMuted: false, isLocked: false },
    ],
    createdAt: new Date(Date.now() - 5400000).toISOString(),
  },
];

const seedUsers: StoreUser[] = [
  {
    id: "user_1", displayName: "سارة", gender: "female", age: 24, country: "السعودية",
    bio: "أحب السفر والمغامرات 🌍 باحثة عن تجارب جديدة", photos: ["https://picsum.photos/400/600?random=11"],
    interests: ["سفر", "موسيقى", "طبخ"], isOnline: true, vipLevel: "gold", isVerified: true,
    coins: 500, pearls: 100, diamonds: 50, level: 15, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 30).toISOString(),
  },
  {
    id: "user_2", displayName: "نور", gender: "female", age: 22, country: "الإمارات",
    bio: "طالبة هندسة 👩‍💻 أحب القراءة والفن", photos: ["https://picsum.photos/400/600?random=22"],
    interests: ["تقنية", "فن", "قراءة"], isOnline: false, vipLevel: "none", isVerified: false,
    coins: 120, pearls: 20, diamonds: 5, level: 5, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 15).toISOString(),
  },
  {
    id: "user_3", displayName: "ريم", gender: "female", age: 26, country: "الكويت",
    bio: "مصممة جرافيك 🎨 أفكر بالألوان", photos: ["https://picsum.photos/400/600?random=33"],
    interests: ["تصميم", "رسم", "أنيمي"], isOnline: true, vipLevel: "platinum", isVerified: true,
    coins: 2000, pearls: 500, diamonds: 200, level: 30, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 60).toISOString(),
  },
  {
    id: "user_4", displayName: "لمى", gender: "female", age: 25, country: "مصر",
    bio: "دكتورة أسنان 😁 مهتمة بالصحة والجمال", photos: ["https://picsum.photos/400/600?random=44"],
    interests: ["رياضة", "صحة", "موسيقى"], isOnline: true, vipLevel: "none", isVerified: false,
    coins: 80, pearls: 10, diamonds: 2, level: 3, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 7).toISOString(),
  },
  {
    id: "user_5", displayName: "هنادي", gender: "female", age: 23, country: "البحرين",
    bio: "محبة للطبيعة 🌿 أحب المشي في الطبيعة", photos: ["https://picsum.photos/400/600?random=55"],
    interests: ["طبيعة", "تصوير", "يوغا"], isOnline: false, vipLevel: "gold", isVerified: true,
    coins: 600, pearls: 150, diamonds: 60, level: 18, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 45).toISOString(),
  },
  {
    id: "user_6", displayName: "فارس", gender: "male", age: 28, country: "السعودية",
    bio: "مبرمج عاشق للتقنية 💻", photos: ["https://picsum.photos/400/600?random=66"],
    interests: ["تقنية", "ألعاب", "موسيقى"], isOnline: true, vipLevel: "silver", isVerified: true,
    coins: 900, pearls: 200, diamonds: 80, level: 22, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 20).toISOString(),
  },
  {
    id: "user_7", displayName: "عمر", gender: "male", age: 30, country: "الأردن",
    bio: "مصور فوتوغرافي 📸 أرى العالم بعدسة مختلفة", photos: ["https://picsum.photos/400/600?random=77"],
    interests: ["تصوير", "سفر", "فن"], isOnline: true, vipLevel: "none", isVerified: false,
    coins: 200, pearls: 40, diamonds: 10, level: 8, role: "user", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 10).toISOString(),
  },
  {
    id: "admin_1", displayName: "المشرف", gender: "male", age: 35, country: "السعودية",
    bio: "مشرف النظام", photos: [], interests: [], isOnline: true, vipLevel: "none", isVerified: true,
    coins: 0, pearls: 0, diamonds: 0, level: 99, role: "admin", isBanned: false,
    createdAt: new Date(Date.now() - 86400000 * 365).toISOString(),
    firebaseUid: "admin_firebase_uid",
  },
];

const seedNotifications: StoreNotification[] = [
  {
    id: "notif_1", userId: "user_1", type: "match", title: "تطابق جديد! 🎉",
    body: "أنت ونور متطابقان الآن، ابدأ المحادثة!", isRead: false,
    fromUserId: "user_2", createdAt: new Date(Date.now() - 3600000).toISOString(),
  },
  {
    id: "notif_2", userId: "user_1", type: "like", title: "إعجاب جديد ❤️",
    body: "ريم أعجبت بك", isRead: false,
    fromUserId: "user_3", createdAt: new Date(Date.now() - 7200000).toISOString(),
  },
  {
    id: "notif_3", userId: "user_1", type: "gift", title: "هدية جديدة 🎁",
    body: "هنادي أرسلت لك باقة ورد", isRead: true,
    fromUserId: "user_5", createdAt: new Date(Date.now() - 86400000).toISOString(),
  },
];

// ── Seed gifts ────────────────────────────────────────────────────────────────

const seedGifts: StoreGift[] = [
  { id: "gift_1",  name: "قلب",     emoji: "❤️",  price: 10,   category: "basic",   isActive: true, sortOrder: 1,  createdAt: new Date().toISOString() },
  { id: "gift_2",  name: "وردة",    emoji: "🌹",  price: 25,   category: "basic",   isActive: true, sortOrder: 2,  createdAt: new Date().toISOString() },
  { id: "gift_3",  name: "هدية",    emoji: "🎁",  price: 50,   category: "basic",   isActive: true, sortOrder: 3,  createdAt: new Date().toISOString() },
  { id: "gift_4",  name: "نار",     emoji: "🔥",  price: 30,   category: "basic",   isActive: true, sortOrder: 4,  createdAt: new Date().toISOString() },
  { id: "gift_5",  name: "موسيقى",  emoji: "🎵",  price: 20,   category: "basic",   isActive: true, sortOrder: 5,  createdAt: new Date().toISOString() },
  { id: "gift_6",  name: "كعكة",    emoji: "🎂",  price: 75,   category: "basic",   isActive: true, sortOrder: 6,  createdAt: new Date().toISOString() },
  { id: "gift_7",  name: "تاج",     emoji: "👑",  price: 200,  category: "special", isActive: true, sortOrder: 7,  createdAt: new Date().toISOString() },
  { id: "gift_8",  name: "ماس",     emoji: "💎",  price: 500,  category: "special", isActive: true, sortOrder: 8,  createdAt: new Date().toISOString() },
  { id: "gift_9",  name: "فراشة",   emoji: "🦋",  price: 100,  category: "special", isActive: true, sortOrder: 9,  createdAt: new Date().toISOString() },
  { id: "gift_10", name: "صاروخ",   emoji: "🚀",  price: 800,  category: "special", isActive: true, sortOrder: 10, createdAt: new Date().toISOString() },
  { id: "gift_11", name: "يخت",     emoji: "⛵",  price: 2000, category: "luxury",  isActive: true, sortOrder: 11, createdAt: new Date().toISOString() },
  { id: "gift_12", name: "سيارة",   emoji: "🚗",  price: 1000, category: "luxury",  isActive: true, sortOrder: 12, createdAt: new Date().toISOString() },
  { id: "gift_13", name: "طائرة",   emoji: "✈️",  price: 3000, category: "luxury",  isActive: true, sortOrder: 13, createdAt: new Date().toISOString() },
  { id: "gift_14", name: "قصر",     emoji: "🏰",  price: 5000, category: "luxury",  isActive: true, sortOrder: 14, createdAt: new Date().toISOString() },
  { id: "gift_15", name: "نجمة",    emoji: "🌟",  price: 150,  category: "special", isActive: true, sortOrder: 15, createdAt: new Date().toISOString() },
];

// ── Store class ─────────────────────────────────────────────────────────────

class InMemoryStore {
  rooms: Map<string, StoreRoom> = new Map();
  users: Map<string, StoreUser> = new Map();
  notifications: Map<string, StoreNotification> = new Map();
  gifts: Map<string, StoreGift> = new Map();

  constructor() {
    seedRooms.forEach(r => this.rooms.set(r.id, r));
    seedUsers.forEach(u => this.users.set(u.id, u));
    seedNotifications.forEach(n => this.notifications.set(n.id, n));
    seedGifts.forEach(g => this.gifts.set(g.id, g));

    // Keep listenerCounts alive with minor variance every 30s
    setInterval(() => {
      this.rooms.forEach(room => {
        if (room.isLive) {
          const delta = Math.floor(Math.random() * 7) - 3;
          room.listenerCount = Math.max(1, room.listenerCount + delta);
        }
      });
    }, 30_000);
  }

  // ── Rooms ────────────────────────────────────────────────────────────────

  getRooms(category?: string): StoreRoom[] {
    const all = Array.from(this.rooms.values()).filter(r => r.isLive);
    if (category && category !== "الكل" && category !== "all") {
      const map: Record<string, string> = {
        "موسيقى": "music", "نقاش": "talk", "ترفيه": "entertainment",
        "رياضة": "sports", "ديني": "religious",
      };
      const cat = map[category] || category;
      return all.filter(r => r.category === cat);
    }
    return all.sort((a, b) => b.listenerCount - a.listenerCount);
  }

  getRoom(id: string): StoreRoom | undefined {
    return this.rooms.get(id);
  }

  createRoom(data: Omit<StoreRoom, "id" | "createdAt">): StoreRoom {
    const id = "room_" + Date.now();
    const room: StoreRoom = { ...data, id, createdAt: new Date().toISOString() };
    this.rooms.set(id, room);
    return room;
  }

  updateRoom(id: string, data: Partial<StoreRoom>): StoreRoom | null {
    const room = this.rooms.get(id);
    if (!room) return null;
    Object.assign(room, data);
    return room;
  }

  deleteRoom(id: string): boolean {
    return this.rooms.delete(id);
  }

  // ── Users ─────────────────────────────────────────────────────────────────

  getUsers(filters?: { gender?: string; isBanned?: boolean }): StoreUser[] {
    let all = Array.from(this.users.values());
    if (filters?.gender) all = all.filter(u => u.gender === filters.gender);
    if (filters?.isBanned !== undefined) all = all.filter(u => u.isBanned === filters.isBanned);
    return all;
  }

  getUser(id: string): StoreUser | undefined {
    return this.users.get(id);
  }

  getUserByFirebaseUid(uid: string): StoreUser | undefined {
    return Array.from(this.users.values()).find(u => u.firebaseUid === uid);
  }

  createUser(data: Omit<StoreUser, "id" | "createdAt">): StoreUser {
    const id = "user_" + Date.now();
    const user: StoreUser = { ...data, id, createdAt: new Date().toISOString() };
    this.users.set(id, user);
    return user;
  }

  updateUser(id: string, data: Partial<StoreUser>): StoreUser | null {
    const user = this.users.get(id);
    if (!user) return null;
    Object.assign(user, data);
    return user;
  }

  // ── Notifications ─────────────────────────────────────────────────────────

  getNotifications(userId: string): StoreNotification[] {
    return Array.from(this.notifications.values())
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }

  addNotification(data: Omit<StoreNotification, "id" | "createdAt">): StoreNotification {
    const id = "notif_" + Date.now();
    const notif: StoreNotification = { ...data, id, createdAt: new Date().toISOString() };
    this.notifications.set(id, notif);
    return notif;
  }

  markNotificationRead(id: string, userId: string): boolean {
    const n = this.notifications.get(id);
    if (!n || n.userId !== userId) return false;
    n.isRead = true;
    return true;
  }

  markAllNotificationsRead(userId: string): void {
    this.notifications.forEach(n => { if (n.userId === userId) n.isRead = true; });
  }

  // ── Gifts ─────────────────────────────────────────────────────────────────

  getGifts(activeOnly = true): StoreGift[] {
    const all = Array.from(this.gifts.values());
    const filtered = activeOnly ? all.filter(g => g.isActive) : all;
    return filtered.sort((a, b) => a.sortOrder - b.sortOrder);
  }

  getGift(id: string): StoreGift | undefined {
    return this.gifts.get(id);
  }

  createGift(data: Omit<StoreGift, "id" | "createdAt">): StoreGift {
    const id = "gift_" + Date.now();
    const gift: StoreGift = { ...data, id, createdAt: new Date().toISOString() };
    this.gifts.set(id, gift);
    return gift;
  }

  updateGift(id: string, data: Partial<StoreGift>): StoreGift | null {
    const gift = this.gifts.get(id);
    if (!gift) return null;
    Object.assign(gift, data);
    return gift;
  }

  deleteGift(id: string): boolean {
    return this.gifts.delete(id);
  }

  // ── Stories ───────────────────────────────────────────────────────────────

  private stories: Map<string, StoreStory> = new Map(
    (() => {
      const now = Date.now();
      const seedStories: StoreStory[] = [
        {
          id: "story_s1", authorId: "user_1", authorName: "سارة", authorPhoto: "https://picsum.photos/400/600?random=11",
          authorVipLevel: "gold", mediaUrl: "https://picsum.photos/400/700?random=201", mediaType: "image",
          caption: "صباح الخير ☀️", duration: 5, viewedBy: [], viewCount: 12,
          createdAt: new Date(now - 3600000).toISOString(), expiresAt: new Date(now + 72000000).toISOString(),
        },
        {
          id: "story_s2", authorId: "user_3", authorName: "ريم", authorPhoto: "https://picsum.photos/400/600?random=33",
          authorVipLevel: "platinum", mediaUrl: "https://picsum.photos/400/700?random=202", mediaType: "image",
          caption: "🎨 مشروعي الجديد", duration: 5, viewedBy: [], viewCount: 45,
          createdAt: new Date(now - 7200000).toISOString(), expiresAt: new Date(now + 68400000).toISOString(),
        },
        {
          id: "story_s3", authorId: "user_4", authorName: "لمى", authorPhoto: "https://picsum.photos/400/600?random=44",
          authorVipLevel: "none", mediaUrl: "https://picsum.photos/400/700?random=203", mediaType: "image",
          caption: "يوم رائع 🌸", duration: 5, viewedBy: [], viewCount: 8,
          createdAt: new Date(now - 1800000).toISOString(), expiresAt: new Date(now + 79200000).toISOString(),
        },
        {
          id: "story_s4", authorId: "user_1", authorName: "سارة", authorPhoto: "https://picsum.photos/400/600?random=11",
          authorVipLevel: "gold", mediaUrl: "https://picsum.photos/400/700?random=204", mediaType: "image",
          caption: "حياة جميلة 💖", duration: 5, viewedBy: [], viewCount: 7,
          createdAt: new Date(now - 900000).toISOString(), expiresAt: new Date(now + 80100000).toISOString(),
        },
      ];
      return seedStories.map(s => [s.id, s] as [string, StoreStory]);
    })()
  );

  getActiveStories(authorIds: string[]): StoreStory[] {
    const now = new Date().toISOString();
    const result: StoreStory[] = [];
    this.stories.forEach(s => {
      if (authorIds.includes(s.authorId) && s.expiresAt > now) {
        result.push(s);
      }
    });
    return result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }

  addStory(story: StoreStory): void {
    this.stories.set(story.id, story);
  }

  markStoryViewed(storyId: string, viewerId: string): void {
    const s = this.stories.get(storyId);
    if (!s) return;
    if (!s.viewedBy.includes(viewerId)) {
      s.viewedBy.push(viewerId);
      s.viewCount++;
    }
  }

  deleteStory(storyId: string, authorId: string): boolean {
    const s = this.stories.get(storyId);
    if (!s || s.authorId !== authorId) return false;
    return this.stories.delete(storyId);
  }

  // ── Follows ───────────────────────────────────────────────────────────────

  // followerId -> Set of followingIds
  private followMap: Map<string, Set<string>> = new Map([
    ["user_2", new Set(["user_1", "user_3"])],
    ["user_4", new Set(["user_1", "user_3"])],
    ["user_5", new Set(["user_1"])],
  ]);

  follow(followerId: string, followingId: string): void {
    if (!this.followMap.has(followerId)) this.followMap.set(followerId, new Set());
    this.followMap.get(followerId)!.add(followingId);
  }

  unfollow(followerId: string, followingId: string): void {
    this.followMap.get(followerId)?.delete(followingId);
  }

  getFollowing(userId: string): string[] {
    return Array.from(this.followMap.get(userId) || []);
  }

  getFollowers(userId: string): string[] {
    const followers: string[] = [];
    this.followMap.forEach((following, followerId) => {
      if (following.has(userId)) followers.push(followerId);
    });
    return followers;
  }

  isFollowing(followerId: string, followingId: string): boolean {
    return this.followMap.get(followerId)?.has(followingId) || false;
  }

  // ── Stats ─────────────────────────────────────────────────────────────────

  getStats() {
    const users = Array.from(this.users.values());
    const rooms = Array.from(this.rooms.values());
    const today = new Date(); today.setHours(0, 0, 0, 0);
    return {
      totalUsers: users.length,
      activeUsers: users.filter(u => u.isOnline).length,
      newUsersToday: users.filter(u => new Date(u.createdAt) >= today).length,
      newUsersThisWeek: users.filter(u => new Date(u.createdAt) >= new Date(Date.now() - 7 * 86400000)).length,
      totalMatches: 42,
      totalMessages: 1337,
      activeRooms: rooms.filter(r => r.isLive).length,
      activeLivestreams: 2,
      totalRevenue: 12500,
      revenueToday: 850,
      revenueThisMonth: 12500,
      vipUsers: users.filter(u => u.vipLevel !== "none").length,
      pendingReports: 3,
      totalAgencies: 2,
      chartData: Array.from({ length: 7 }, (_, i) => {
        const d = new Date(); d.setDate(d.getDate() - (6 - i));
        return {
          date: d.toISOString().split("T")[0],
          users: Math.floor(Math.random() * 50) + 10,
          revenue: Math.floor(Math.random() * 500) + 100,
          matches: Math.floor(Math.random() * 30) + 5,
        };
      }),
    };
  }
}

export const inMemoryStore = new InMemoryStore();
/** @deprecated use inMemoryStore */
export const store = inMemoryStore;
