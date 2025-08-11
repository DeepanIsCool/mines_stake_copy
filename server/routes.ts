import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { gameConfigSchema, revealTileSchema, cashOutSchema, type GameHistory, type InsertGameHistory } from "@shared/schema";
import { randomUUID } from "crypto";

// Active games in memory
const activeGames = new Map<string, {
  id: string;
  userId?: string;
  betAmount: string;
  minesCount: number;
  minePositions: number[];
  revealedTiles: number[];
  multiplier: string;
  isActive: boolean;
  gameNumber: number;
}>();

// Generate random mine positions
function generateMinePositions(count: number): number[] {
  const positions = new Set<number>();
  while (positions.size < count) {
    positions.add(Math.floor(Math.random() * 25));
  }
  return Array.from(positions);
}

// Calculate multiplier based on revealed tiles and mines
function calculateMultiplier(revealedCount: number, minesCount: number): number {
  if (revealedCount === 0) return 1.0;
  
  const totalTiles = 25;
  const safeTiles = totalTiles - minesCount;
  
  let multiplier = 1.0;
  for (let i = 0; i < revealedCount; i++) {
    const remainingSafeTiles = safeTiles - i;
    const remainingTotalTiles = totalTiles - i;
    multiplier *= remainingTotalTiles / remainingSafeTiles;
  }
  
  return Math.round(multiplier * 100) / 100;
}

export async function registerRoutes(app: Express): Promise<Server> {
  // Start new game
  app.post("/api/game/start", async (req, res) => {
    try {
      const { betAmount, minesCount } = gameConfigSchema.parse(req.body);
      
      const gameId = randomUUID();
      const minePositions = generateMinePositions(minesCount);
      const gameNumber = Date.now(); // Simple game number generation
      
      const game = {
        id: gameId,
        userId: undefined, // No user system for now
        betAmount,
        minesCount,
        minePositions,
        revealedTiles: [],
        multiplier: "1.00",
        isActive: true,
        gameNumber
      };
      
      activeGames.set(gameId, game);
      
      res.json({
        gameId,
        gameNumber,
        minesCount,
        multiplier: 1.0,
        nextPayout: parseFloat(betAmount) * 1.0
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid game configuration" });
    }
  });

  // Reveal tile
  app.post("/api/game/reveal", async (req, res) => {
    try {
      const { gameId, tileIndex } = revealTileSchema.parse(req.body);
      
      const game = activeGames.get(gameId);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      if (!game.isActive) {
        return res.status(400).json({ message: "Game is not active" });
      }
      
      if (game.revealedTiles.includes(tileIndex)) {
        return res.status(400).json({ message: "Tile already revealed" });
      }
      
      game.revealedTiles.push(tileIndex);
      
      const isMine = game.minePositions.includes(tileIndex);
      
      if (isMine) {
        // Game over - hit mine
        game.isActive = false;
        
        // Save game to history
        const gameHistory: InsertGameHistory = {
          userId: game.userId,
          betAmount: game.betAmount,
          minesCount: game.minesCount,
          minePositions: game.minePositions,
          revealedTiles: game.revealedTiles,
          multiplier: game.multiplier,
          payout: "0",
          isWin: false,
          cashedOut: false,
          gameNumber: game.gameNumber
        };
        
        await storage.createGameHistory(gameHistory);
        
        res.json({
          result: "mine",
          gameOver: true,
          isWin: false,
          tileContent: "mine",
          multiplier: parseFloat(game.multiplier),
          payout: 0,
          revealedTiles: game.revealedTiles,
          minePositions: game.minePositions
        });
      } else {
        // Safe tile - calculate new multiplier
        const newMultiplier = calculateMultiplier(game.revealedTiles.length, game.minesCount);
        game.multiplier = newMultiplier.toFixed(2);
        
        const nextPayout = parseFloat(game.betAmount) * newMultiplier;
        
        res.json({
          result: "gem",
          gameOver: false,
          tileContent: "gem",
          multiplier: newMultiplier,
          nextPayout,
          revealedTiles: game.revealedTiles,
          tilesRevealed: game.revealedTiles.length
        });
      }
    } catch (error) {
      res.status(400).json({ message: "Invalid tile reveal request" });
    }
  });

  // Cash out
  app.post("/api/game/cashout", async (req, res) => {
    try {
      const { gameId } = cashOutSchema.parse(req.body);
      
      const game = activeGames.get(gameId);
      if (!game) {
        return res.status(404).json({ message: "Game not found" });
      }
      
      if (!game.isActive) {
        return res.status(400).json({ message: "Game is not active" });
      }
      
      if (game.revealedTiles.length === 0) {
        return res.status(400).json({ message: "Cannot cash out without revealing any tiles" });
      }
      
      game.isActive = false;
      const payout = parseFloat(game.betAmount) * parseFloat(game.multiplier);
      
      // Save game to history
      const gameHistory: InsertGameHistory = {
        userId: game.userId,
        betAmount: game.betAmount,
        minesCount: game.minesCount,
        minePositions: game.minePositions,
        revealedTiles: game.revealedTiles,
        multiplier: game.multiplier,
        payout: payout.toFixed(8),
        isWin: true,
        cashedOut: true,
        gameNumber: game.gameNumber
      };
      
      await storage.createGameHistory(gameHistory);
      
      res.json({
        success: true,
        payout,
        multiplier: parseFloat(game.multiplier),
        profit: payout - parseFloat(game.betAmount)
      });
    } catch (error) {
      res.status(400).json({ message: "Invalid cash out request" });
    }
  });

  // Get game stats
  app.get("/api/game/stats", async (req, res) => {
    try {
      // For now, return mock stats since we don't have user system
      const allGames = Array.from(activeGames.values()).filter(g => !g.isActive);
      const totalGames = allGames.length;
      const gamesWon = allGames.filter(g => parseFloat(g.multiplier) > 1.0).length;
      
      res.json({
        gamesPlayed: totalGames,
        gamesWon,
        totalProfit: 0,
        bestMultiplier: 1.0
      });
    } catch (error) {
      res.status(500).json({ message: "Failed to get stats" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
