import { pgTable, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const reportReasonEnum = pgEnum("report_reason", [
  "spam", "harassment", "inappropriate_content", "fake_profile", "other"
]);
export const reportStatusEnum = pgEnum("report_status", ["pending", "reviewed", "resolved"]);
export const reportActionEnum = pgEnum("report_action", ["dismiss", "warn", "ban", "shadow_ban"]);

export const reportsTable = pgTable("reports", {
  id: text("id").primaryKey(),
  reporterId: text("reporter_id").notNull(),
  reportedId: text("reported_id").notNull(),
  reason: reportReasonEnum("reason").notNull(),
  description: text("description"),
  status: reportStatusEnum("status").default("pending"),
  action: reportActionEnum("action"),
  actionNote: text("action_note"),
  resolvedBy: text("resolved_by"),
  createdAt: timestamp("created_at").defaultNow(),
  resolvedAt: timestamp("resolved_at"),
});

export const insertReportSchema = createInsertSchema(reportsTable).omit({ createdAt: true });
export type InsertReport = z.infer<typeof insertReportSchema>;
export type Report = typeof reportsTable.$inferSelect;
