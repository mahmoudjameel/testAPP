import { pgTable, text, integer, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const giftsTable = pgTable("gifts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  imageUrl: text("image_url"),
  animationUrl: text("animation_url"),
  price: integer("price").notNull(),
  category: text("category"),
  isSpecial: boolean("is_special").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const giftTransactionsTable = pgTable("gift_transactions", {
  id: text("id").primaryKey(),
  senderId: text("sender_id").notNull(),
  recipientId: text("recipient_id").notNull(),
  giftId: text("gift_id").notNull(),
  roomId: text("room_id"),
  streamId: text("stream_id"),
  quantity: integer("quantity").default(1),
  totalCoins: integer("total_coins").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertGiftSchema = createInsertSchema(giftsTable).omit({ createdAt: true });
export type InsertGift = z.infer<typeof insertGiftSchema>;
export type Gift = typeof giftsTable.$inferSelect;

export const insertGiftTransactionSchema = createInsertSchema(giftTransactionsTable).omit({ createdAt: true });
export type InsertGiftTransaction = z.infer<typeof insertGiftTransactionSchema>;
export type GiftTransaction = typeof giftTransactionsTable.$inferSelect;
