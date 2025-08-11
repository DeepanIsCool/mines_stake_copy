import { type User, type InsertUser, type GameHistory, type InsertGameHistory, type GameStats, type InsertGameStats } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  
  createGameHistory(game: InsertGameHistory): Promise<GameHistory>;
  getGameHistory(id: string): Promise<GameHistory | undefined>;
  getGameHistoryByUser(userId: string): Promise<GameHistory[]>;
  
  getGameStats(userId: string): Promise<GameStats | undefined>;
  createGameStats(stats: InsertGameStats): Promise<GameStats>;
  updateGameStats(userId: string, stats: Partial<GameStats>): Promise<GameStats | undefined>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private gameHistory: Map<string, GameHistory>;
  private gameStats: Map<string, GameStats>;

  constructor() {
    this.users = new Map();
    this.gameHistory = new Map();
    this.gameStats = new Map();
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async createGameHistory(insertGame: InsertGameHistory): Promise<GameHistory> {
    const id = randomUUID();
    const game: GameHistory = { 
      id,
      userId: insertGame.userId || null,
      betAmount: insertGame.betAmount,
      minesCount: insertGame.minesCount,
      minePositions: Array.isArray(insertGame.minePositions) ? insertGame.minePositions : [],
      revealedTiles: Array.isArray(insertGame.revealedTiles) ? insertGame.revealedTiles : [],
      multiplier: insertGame.multiplier,
      payout: insertGame.payout,
      isWin: insertGame.isWin,
      cashedOut: insertGame.cashedOut,
      gameNumber: insertGame.gameNumber,
      createdAt: new Date()
    };
    this.gameHistory.set(id, game);
    return game;
  }

  async getGameHistory(id: string): Promise<GameHistory | undefined> {
    return this.gameHistory.get(id);
  }

  async getGameHistoryByUser(userId: string): Promise<GameHistory[]> {
    return Array.from(this.gameHistory.values()).filter(
      (game) => game.userId === userId
    ).sort((a, b) => b.createdAt.getTime() - a.createdAt.getTime());
  }

  async getGameStats(userId: string): Promise<GameStats | undefined> {
    return Array.from(this.gameStats.values()).find(
      (stats) => stats.userId === userId
    );
  }

  async createGameStats(insertStats: InsertGameStats): Promise<GameStats> {
    const id = randomUUID();
    const stats: GameStats = { 
      ...insertStats, 
      id,
      userId: insertStats.userId || null,
      totalProfit: insertStats.totalProfit || '0',
      gamesPlayed: insertStats.gamesPlayed || 0,
      gamesWon: insertStats.gamesWon || 0,
      bestMultiplier: insertStats.bestMultiplier || '1.00',
      totalWagered: insertStats.totalWagered || '0'
    };
    this.gameStats.set(id, stats);
    return stats;
  }

  async updateGameStats(userId: string, updates: Partial<GameStats>): Promise<GameStats | undefined> {
    const existing = await this.getGameStats(userId);
    if (!existing) return undefined;
    
    const updated: GameStats = { ...existing, ...updates };
    this.gameStats.set(existing.id, updated);
    return updated;
  }
}

export const storage = new MemStorage();
