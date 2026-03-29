import { pgTable, text, integer, real, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const transactionTypeEnum = pgEnum("transaction_type", [
  "purchase", "gift_sent", "gift_received", "reward", "withdrawal", "vip_fee"
]);
export const currencyEnum = pgEnum("currency", ["coins", "pearls", "diamonds"]);

export const coinPackagesTable = pgTable("coin_packages", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  coins: integer("coins").notNull(),
  bonusCoins: integer("bonus_coins").default(0),
  price: real("price").notNull(),
  currency: text("currency").notNull().default("USD"),
  isPopular: boolean("is_popular").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const transactionsTable = pgTable("transactions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  type: transactionTypeEnum("type").notNull(),
  amount: integer("amount").notNull(),
  currency: currencyEnum("currency").notNull(),
  description: text("description"),
  relatedId: text("related_id"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertCoinPackageSchema = createInsertSchema(coinPackagesTable).omit({ createdAt: true });
export type InsertCoinPackage = z.infer<typeof insertCoinPackageSchema>;
export type CoinPackage = typeof coinPackagesTable.$inferSelect;

export const insertTransactionSchema = createInsertSchema(transactionsTable).omit({ createdAt: true });
export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactionsTable.$inferSelect;
