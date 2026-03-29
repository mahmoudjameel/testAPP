import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const livestreamsTable = pgTable("livestreams", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  streamerId: text("streamer_id").notNull(),
  thumbnailUrl: text("thumbnail_url"),
  viewerCount: integer("viewer_count").default(0),
  giftsReceived: integer("gifts_received").default(0),
  isLive: boolean("is_live").default(true),
  agoraToken: text("agora_token"),
  channelName: text("channel_name"),
  startedAt: timestamp("started_at").defaultNow(),
  endedAt: timestamp("ended_at"),
});

export const insertLivestreamSchema = createInsertSchema(livestreamsTable).omit({ startedAt: true });
export type InsertLivestream = z.infer<typeof insertLivestreamSchema>;
export type Livestream = typeof livestreamsTable.$inferSelect;
