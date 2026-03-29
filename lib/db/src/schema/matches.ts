import { pgTable, text, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const likeTypeEnum = pgEnum("like_type", ["regular", "super"]);

export const likesTable = pgTable("likes", {
  id: text("id").primaryKey(),
  fromUserId: text("from_user_id").notNull(),
  toUserId: text("to_user_id").notNull(),
  type: likeTypeEnum("type").default("regular"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const matchesTable = pgTable("matches", {
  id: text("id").primaryKey(),
  user1Id: text("user1_id").notNull(),
  user2Id: text("user2_id").notNull(),
  conversationId: text("conversation_id"),
  matchedAt: timestamp("matched_at").defaultNow(),
  isActive: boolean("is_active").default(true),
});

export const blocksTable = pgTable("blocks", {
  id: text("id").primaryKey(),
  blockerId: text("blocker_id").notNull(),
  blockedId: text("blocked_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const profileVisitsTable = pgTable("profile_visits", {
  id: text("id").primaryKey(),
  visitorId: text("visitor_id").notNull(),
  visitedId: text("visited_id").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertLikeSchema = createInsertSchema(likesTable).omit({ createdAt: true });
export type InsertLike = z.infer<typeof insertLikeSchema>;
export type Like = typeof likesTable.$inferSelect;

export const insertMatchSchema = createInsertSchema(matchesTable).omit({ matchedAt: true });
export type InsertMatch = z.infer<typeof insertMatchSchema>;
export type Match = typeof matchesTable.$inferSelect;
