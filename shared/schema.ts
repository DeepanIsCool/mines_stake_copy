import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const gameHistory = pgTable("game_history", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  betAmount: decimal("bet_amount", { precision: 18, scale: 8 }).notNull(),
  minesCount: integer("mines_count").notNull(),
  minePositions: jsonb("mine_positions").$type<number[]>().notNull(),
  revealedTiles: jsonb("revealed_tiles").$type<number[]>().notNull(),
  multiplier: decimal("multiplier", { precision: 10, scale: 2 }).notNull(),
  payout: decimal("payout", { precision: 18, scale: 8 }).notNull(),
  isWin: boolean("is_win").notNull(),
  cashedOut: boolean("cashed_out").notNull(),
  gameNumber: integer("game_number").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const gameStats = pgTable("game_stats", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id"),
  totalProfit: decimal("total_profit", { precision: 18, scale: 8 }).notNull().default('0'),
  gamesPlayed: integer("games_played").notNull().default(0),
  gamesWon: integer("games_won").notNull().default(0),
  bestMultiplier: decimal("best_multiplier", { precision: 10, scale: 2 }).notNull().default('1.00'),
  totalWagered: decimal("total_wagered", { precision: 18, scale: 8 }).notNull().default('0'),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertGameHistorySchema = createInsertSchema(gameHistory).omit({
  id: true,
  createdAt: true,
});

export const insertGameStatsSchema = createInsertSchema(gameStats).omit({
  id: true,
});

export const gameConfigSchema = z.object({
  betAmount: z.string().refine(val => !isNaN(parseFloat(val)) && parseFloat(val) > 0, "Invalid bet amount"),
  minesCount: z.number().min(1).max(24),
});

export const revealTileSchema = z.object({
  gameId: z.string(),
  tileIndex: z.number().min(0).max(24),
});

export const cashOutSchema = z.object({
  gameId: z.string(),
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;
export type GameHistory = typeof gameHistory.$inferSelect;
export type InsertGameHistory = z.infer<typeof insertGameHistorySchema>;
export type GameStats = typeof gameStats.$inferSelect;
export type InsertGameStats = z.infer<typeof insertGameStatsSchema>;
export type GameConfig = z.infer<typeof gameConfigSchema>;
export type RevealTile = z.infer<typeof revealTileSchema>;
export type CashOut = z.infer<typeof cashOutSchema>;
