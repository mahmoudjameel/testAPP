import { pgTable, text, integer, real, boolean, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const agenciesTable = pgTable("agencies", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  logoUrl: text("logo_url"),
  ownerId: text("owner_id").notNull(),
  memberCount: integer("member_count").default(0),
  totalGiftsEarned: integer("total_gifts_earned").default(0),
  commissionRate: real("commission_rate").default(0.7),
  isActive: boolean("is_active").default(true),
  createdAt: timestamp("created_at").defaultNow(),
});

export const agencyMembersTable = pgTable("agency_members", {
  id: text("id").primaryKey(),
  agencyId: text("agency_id").notNull(),
  userId: text("user_id").notNull(),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const insertAgencySchema = createInsertSchema(agenciesTable).omit({ createdAt: true });
export type InsertAgency = z.infer<typeof insertAgencySchema>;
export type Agency = typeof agenciesTable.$inferSelect;
