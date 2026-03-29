import { pgTable, text, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const gameTypeEnum = pgEnum("game_type", ["truth_or_dare", "quiz", "word_game", "puzzle"]);

export const gamesTable = pgTable("games", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  iconUrl: text("icon_url"),
  type: gameTypeEnum("type").notNull(),
  minPlayers: integer("min_players").default(2),
  maxPlayers: integer("max_players").default(2),
  isAvailable: boolean("is_available").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const gameInvitesTable = pgTable("game_invites", {
  id: text("id").primaryKey(),
  gameId: text("game_id").notNull(),
  fromUserId: text("from_user_id").notNull(),
  toUserId: text("to_user_id").notNull(),
  conversationId: text("conversation_id"),
  status: text("status").default("pending"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGameSchema = createInsertSchema(gamesTable).omit({ createdAt: true });
export type InsertGame = z.infer<typeof insertGameSchema>;
export type Game = typeof gamesTable.$inferSelect;
