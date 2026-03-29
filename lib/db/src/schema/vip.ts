import { pgTable, text, real, integer, boolean, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const vipDurationEnum = pgEnum("vip_duration", ["monthly", "yearly"]);

export const vipPlansTable = pgTable("vip_plans", {
  id: text("id").primaryKey(),
  level: text("level").notNull(),
  name: text("name").notNull(),
  monthlyPrice: real("monthly_price").notNull(),
  yearlyPrice: real("yearly_price"),
  features: text("features").array().default([]),
  dailyCoins: integer("daily_coins").default(0),
  unlimitedLikes: boolean("unlimited_likes").default(false),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const vipSubscriptionsTable = pgTable("vip_subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  planId: text("plan_id").notNull(),
  level: text("level").notNull(),
  duration: vipDurationEnum("duration").notNull(),
  startDate: timestamp("start_date").defaultNow(),
  endDate: timestamp("end_date").notNull(),
  isActive: boolean("is_active").default(true),
  paymentToken: text("payment_token"),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVipPlanSchema = createInsertSchema(vipPlansTable).omit({ createdAt: true });
export type InsertVipPlan = z.infer<typeof insertVipPlanSchema>;
export type VipPlan = typeof vipPlansTable.$inferSelect;

export const insertVipSubscriptionSchema = createInsertSchema(vipSubscriptionsTable).omit({ createdAt: true });
export type InsertVipSubscription = z.infer<typeof insertVipSubscriptionSchema>;
export type VipSubscription = typeof vipSubscriptionsTable.$inferSelect;
