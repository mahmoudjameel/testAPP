import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const roomsTable = pgTable("rooms", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  coverImage: text("cover_image"),
  ownerId: text("owner_id").notNull(),
  category: text("category"),
  isPrivate: boolean("is_private").default(false),
  isLive: boolean("is_live").default(true),
  listenerCount: integer("listener_count").default(0),
  totalGiftsReceived: integer("total_gifts_received").default(0),
  agoraChannelName: text("agora_channel_name"),
  createdAt: timestamp("created_at").defaultNow(),
  endedAt: timestamp("ended_at"),
});

export const roomSeatsTable = pgTable("room_seats", {
  id: text("id").primaryKey(),
  roomId: text("room_id").notNull(),
  seatNumber: integer("seat_number").notNull(),
  userId: text("user_id"),
  isMuted: boolean("is_muted").default(false),
  isLocked: boolean("is_locked").default(false),
});

export const insertRoomSchema = createInsertSchema(roomsTable).omit({ createdAt: true });
export type InsertRoom = z.infer<typeof insertRoomSchema>;
export type Room = typeof roomsTable.$inferSelect;
