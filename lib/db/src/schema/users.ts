import { pgTable, text, integer, boolean, real, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const genderEnum = pgEnum("gender", ["male", "female"]);
export const vipLevelEnum = pgEnum("vip_level", ["none", "bronze", "silver", "gold"]);
export const userRoleEnum = pgEnum("user_role", ["user", "moderator", "admin", "super_admin"]);
export const userStatusEnum = pgEnum("user_status", ["active", "banned", "suspended"]);

export const usersTable = pgTable("users", {
  id: text("id").primaryKey(),
  displayName: text("display_name").notNull(),
  email: text("email"),
  phone: text("phone"),
  firebaseUid: text("firebase_uid").unique(),
  gender: genderEnum("gender").notNull(),
  birthdate: text("birthdate").notNull(),
  country: text("country").notNull(),
  bio: text("bio"),
  photos: text("photos").array().default([]),
  interests: text("interests").array().default([]),
  isVerified: boolean("is_verified").default(false),
  isOnline: boolean("is_online").default(false),
  lastSeen: timestamp("last_seen"),
  vipLevel: vipLevelEnum("vip_level").default("none"),
  coins: integer("coins").default(0),
  pearls: integer("pearls").default(0),
  diamonds: integer("diamonds").default(0),
  level: integer("level").default(1),
  chatLevel: integer("chat_level").default(0),
  isBanned: boolean("is_banned").default(false),
  banReason: text("ban_reason"),
  banUntil: timestamp("ban_until"),
  isShadowBanned: boolean("is_shadow_banned").default(false),
  latitude: real("latitude"),
  longitude: real("longitude"),
  role: userRoleEnum("role").default("user"),
  agencyId: text("agency_id"),
  fcmToken: text("fcm_token"),
  refreshToken: text("refresh_token"),
  dailyLikesUsed: integer("daily_likes_used").default(0),
  dailySuperLikesUsed: integer("daily_super_likes_used").default(0),
  lastLikesReset: timestamp("last_likes_reset"),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertUserSchema = createInsertSchema(usersTable).omit({ createdAt: true, updatedAt: true });
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof usersTable.$inferSelect;
