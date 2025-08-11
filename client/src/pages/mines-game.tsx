import { useState, useEffect } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import BettingPanel from "@/components/betting-panel";
import GameGrid from "@/components/game-grid";
import GameOverModal from "@/components/game-over-modal";
import { Button } from "@/components/ui/button";
import { calculateNextPayout } from "@/lib/game-utils";

interface GameState {
  gameId: string | null;
  gameNumber: number;
  isPlaying: boolean;
  betAmount: string;
  minesCount: number;
  multiplier: number;
  nextPayout: number;
  revealedTiles: number[];
  minePositions: number[];
  tilesRevealed: number;
  isAutobet: boolean;
  autobetConfig?: AutobetConfig;
  autobetStats: {
    gamesPlayed: number;
    currentProfit: number;
  };
}

interface AutobetConfig {
  betAmount: string;
  numberOfBets: number;
  stopOnProfit: string;
  stopOnLoss: string;
  selectedTiles: number[];
}

interface TileRevealResponse {
  result: 'mine' | 'gem';
  gameOver: boolean;
  isWin?: boolean;
  tileContent: 'mine' | 'gem';
  multiplier: number;
  payout?: number;
  nextPayout?: number;
  revealedTiles: number[];
  minePositions?: number[];
  tilesRevealed?: number;
}

interface CashOutResponse {
  success: boolean;
  payout: number;
  multiplier: number;
  profit: number;
}

export default function MinesGame() {
  const { toast } = useToast();
  
  const [gameState, setGameState] = useState<GameState>({
    gameId: null,
    gameNumber: 0,
    isPlaying: false,
    betAmount: "0.00000000",
    minesCount: 3,
    multiplier: 1.0,
    nextPayout: 0,
    revealedTiles: [],
    minePositions: [],
    tilesRevealed: 0,
    isAutobet: false,
    autobetStats: {
      gamesPlayed: 0,
      currentProfit: 0
    }
  });

  const [gameMode, setGameMode] = useState<'manual' | 'auto'>('manual');
  const [showGameOver, setShowGameOver] = useState(false);
  const [gameResult, setGameResult] = useState<{
    isWin: boolean;
    payout: number;
    multiplier: number;
    betAmount: string;
  } | null>(null);

  // Start game mutation
  const startGameMutation = useMutation({
    mutationFn: async ({ betAmount, minesCount }: { betAmount: string; minesCount: number }) => {
      const response = await apiRequest("POST", "/api/game/start", {
        betAmount,
        minesCount
      });
      return response.json();
    },
    onSuccess: (data) => {
      setGameState(prev => ({
        ...prev,
        gameId: data.gameId,
        gameNumber: data.gameNumber,
        isPlaying: true,
        multiplier: data.multiplier,
        nextPayout: data.nextPayout,
        revealedTiles: [],
        minePositions: [],
        tilesRevealed: 0
      }));
      toast({
        title: "Game Started",
        description: "Good luck! Click tiles to reveal gems.",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to start game. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Reveal tile mutation
  const revealTileMutation = useMutation({
    mutationFn: async ({ gameId, tileIndex }: { gameId: string; tileIndex: number }) => {
      const response = await apiRequest("POST", "/api/game/reveal", {
        gameId,
        tileIndex
      });
      return await response.json() as TileRevealResponse;
    },
    onSuccess: (data) => {
      setGameState(prev => ({
        ...prev,
        multiplier: data.multiplier,
        nextPayout: data.nextPayout || 0,
        revealedTiles: data.revealedTiles,
        tilesRevealed: data.tilesRevealed || data.revealedTiles.length,
        minePositions: data.minePositions || prev.minePositions
      }));

      if (data.gameOver) {
        const isWin = data.isWin || false;
        const payout = data.payout || 0;
        
        setGameState(prev => {
          const newProfit = prev.autobetStats.currentProfit + (payout - parseFloat(prev.betAmount));
          const newGamesPlayed = prev.autobetStats.gamesPlayed + 1;
          
          return {
            ...prev, 
            isPlaying: false,
            autobetStats: {
              gamesPlayed: newGamesPlayed,
              currentProfit: newProfit
            }
          };
        });
        
        // Check autobet stop conditions
        if (gameState.isAutobet && gameState.autobetConfig) {
          const config = gameState.autobetConfig;
          const newProfit = gameState.autobetStats.currentProfit + (payout - parseFloat(gameState.betAmount));
          const shouldStop = 
            (config.numberOfBets > 0 && gameState.autobetStats.gamesPlayed >= config.numberOfBets) ||
            (parseFloat(config.stopOnProfit) > 0 && newProfit >= parseFloat(config.stopOnProfit)) ||
            (parseFloat(config.stopOnLoss) > 0 && newProfit <= -parseFloat(config.stopOnLoss));
            
          if (!shouldStop) {
            // Continue autobet
            setTimeout(() => {
              startGameMutation.mutate({ 
                betAmount: config.betAmount, 
                minesCount: gameState.minesCount 
              });
            }, 2000);
            return;
          } else {
            setGameState(prev => ({ ...prev, isAutobet: false, autobetConfig: undefined }));
          }
        }
        
        setGameResult({
          isWin,
          payout,
          multiplier: data.multiplier,
          betAmount: gameState.betAmount
        });
        setShowGameOver(true);

        if (data.result === 'mine') {
          toast({
            title: gameState.isAutobet ? "Autobet Stopped" : "Game Over",
            description: gameState.isAutobet ? "Hit a mine during autobet" : "You hit a mine! Better luck next time.",
            variant: "destructive",
          });
        }
      } else if (data.result === 'gem') {
        toast({
          title: "Gem Found!",
          description: `Multiplier: ${data.multiplier.toFixed(2)}x`,
        });
      }
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to reveal tile. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Cash out mutation
  const cashOutMutation = useMutation({
    mutationFn: async (gameId: string) => {
      const response = await apiRequest("POST", "/api/game/cashout", {
        gameId
      });
      return await response.json() as CashOutResponse;
    },
    onSuccess: (data) => {
      setGameState(prev => ({ ...prev, isPlaying: false }));
      
      setGameResult({
        isWin: true,
        payout: data.payout,
        multiplier: data.multiplier,
        betAmount: gameState.betAmount
      });
      setShowGameOver(true);

      toast({
        title: "Cashed Out!",
        description: `You won ${data.payout.toFixed(8)} with ${data.multiplier.toFixed(2)}x multiplier!`,
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to cash out. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Get game stats
  const { data: gameStats } = useQuery<{
    gamesPlayed: number;
    gamesWon: number;
    totalProfit: number;
    bestMultiplier: number;
  }>({
    queryKey: ['/api/game/stats'],
    refetchInterval: false,
  });

  const handleStartGame = (betAmount: string, minesCount: number) => {
    setGameState(prev => ({
      ...prev,
      betAmount,
      minesCount
    }));
    
    startGameMutation.mutate({ betAmount, minesCount });
  };

  const handleTileClick = (tileIndex: number) => {
    if (!gameState.gameId || !gameState.isPlaying || gameState.revealedTiles.includes(tileIndex)) {
      return;
    }
    
    revealTileMutation.mutate({
      gameId: gameState.gameId,
      tileIndex
    });
  };

  const handleCashOut = () => {
    if (!gameState.gameId || !gameState.isPlaying) {
      return;
    }
    
    cashOutMutation.mutate(gameState.gameId);
  };

  const handlePlayAgain = () => {
    setShowGameOver(false);
    setGameResult(null);
    setGameState(prev => ({
      ...prev,
      gameId: null,
      isPlaying: false,
      multiplier: 1.0,
      nextPayout: 0,
      revealedTiles: [],
      minePositions: [],
      tilesRevealed: 0,
      isAutobet: false,
      autobetConfig: undefined
    }));
  };

  const handleRandomTile = () => {
    if (!gameState.isPlaying || gameState.revealedTiles.length >= 25) return;
    
    const availableTiles = Array.from({ length: 25 }, (_, i) => i)
      .filter(index => !gameState.revealedTiles.includes(index));
    
    if (availableTiles.length > 0) {
      const randomIndex = availableTiles[Math.floor(Math.random() * availableTiles.length)];
      handleTileClick(randomIndex);
    }
  };

  const handleStartAutobet = (config: AutobetConfig) => {
    setGameState(prev => ({
      ...prev,
      betAmount: config.betAmount,
      isAutobet: true,
      autobetConfig: config,
      autobetStats: { gamesPlayed: 0, currentProfit: 0 }
    }));
    
    startGameMutation.mutate({ 
      betAmount: config.betAmount, 
      minesCount: gameState.minesCount 
    });
  };

  const processAutobetTile = () => {
    if (!gameState.isAutobet || !gameState.autobetConfig) return;
    
    const { selectedTiles } = gameState.autobetConfig;
    const availableSelectedTiles = selectedTiles.filter(index => 
      !gameState.revealedTiles.includes(index)
    );
    
    if (availableSelectedTiles.length > 0) {
      const nextTile = availableSelectedTiles[0];
      handleTileClick(nextTile);
    }
  };

  // Auto process tiles when in autobet mode
  useEffect(() => {
    if (gameState.isAutobet && gameState.isPlaying && gameState.autobetConfig && !revealTileMutation.isPending) {
      const timer = setTimeout(processAutobetTile, 1000); // Delay between auto moves
      return () => clearTimeout(timer);
    }
  }, [gameState.isAutobet, gameState.isPlaying, gameState.revealedTiles.length, revealTileMutation.isPending, gameState.autobetConfig]);

  const canCashOut = gameState.isPlaying && gameState.tilesRevealed > 0;

  return (
    <div className="min-h-screen bg-game-primary font-inter text-white">
      <div className="flex flex-col lg:flex-row min-h-screen">
        {/* Left Sidebar - Betting Panel */}
        <BettingPanel
          gameMode={gameMode}
          onGameModeChange={setGameMode}
          isPlaying={gameState.isPlaying}
          isLoading={startGameMutation.isPending}
          onStartGame={handleStartGame}
          onStartAutobet={handleStartAutobet}
          onRandomTile={handleRandomTile}
          gameStats={gameStats}
          currentMultiplier={gameState.multiplier}
          totalProfit={gameStats?.totalProfit || 0}
          gamesPlayed={gameStats?.gamesPlayed || 0}
        />

        {/* Main Game Area */}
        <div className="flex-1 flex flex-col">
          {/* Game Header */}
          <div className="bg-game-secondary border-b border-game-neutral-600 p-6">
            <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
              <div>
                <h1 className="text-2xl font-bold text-white mb-2">Mines</h1>
                <p className="text-gray-400 text-sm">Find the hidden gems and avoid the mines to win big!</p>
              </div>
              
              {/* Current Game Status */}
              <div className="flex items-center space-x-6">
                <div className="text-center">
                  <div className="text-xs text-gray-400 uppercase tracking-wide">Next Payout</div>
                  <div className="text-xl font-bold text-game-gold neon-text">
                    {gameState.nextPayout.toFixed(8)}
                  </div>
                </div>
                {!gameState.isAutobet && (
                  <Button
                    onClick={handleCashOut}
                    disabled={!canCashOut || cashOutMutation.isPending}
                    className={`bg-game-gold hover:bg-opacity-90 text-black font-semibold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95 ${
                      !canCashOut ? 'opacity-50 cursor-not-allowed' : ''
                    }`}
                  >
                    {cashOutMutation.isPending ? 'Cashing Out...' : 'Cash Out'}
                  </Button>
                )}
                {gameState.isAutobet && gameState.isPlaying && (
                  <Button
                    onClick={() => setGameState(prev => ({ ...prev, isAutobet: false, autobetConfig: undefined }))}
                    className="bg-game-danger hover:bg-opacity-90 text-white font-semibold py-3 px-8 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105 active:scale-95"
                  >
                    Stop Autobet
                  </Button>
                )}
              </div>
            </div>
          </div>

          {/* Game Grid Container */}
          <div className="flex-1 flex items-center justify-center p-6 bg-gradient-to-br from-game-primary to-game-secondary">
            <GameGrid
              onTileClick={handleTileClick}
              revealedTiles={gameState.revealedTiles}
              minePositions={gameState.minePositions}
              isPlaying={gameState.isPlaying}
              isRevealing={revealTileMutation.isPending}
            />
          </div>

          {/* Bottom Game Controls */}
          <div className="bg-game-secondary border-t border-game-neutral-600 p-4">
            <div className="flex items-center justify-between">
              {/* Game Info Icons */}
              <div className="flex items-center space-x-6">
                <button className="text-gray-400 hover:text-white transition-colors duration-200">
                  <i className="fas fa-cog text-lg"></i>
                </button>
                <button className="text-gray-400 hover:text-white transition-colors duration-200">
                  <i className="fas fa-expand text-lg"></i>
                </button>
                <button className="text-gray-400 hover:text-white transition-colors duration-200">
                  <i className="fas fa-chart-bar text-lg"></i>
                </button>
                <button className="text-gray-400 hover:text-white transition-colors duration-200">
                  <i className="fas fa-star text-lg"></i>
                </button>
              </div>

              {/* Game Stats Display */}
              <div className="text-center">
                <div className="text-xs text-gray-400 uppercase tracking-wide">
                  {gameState.isAutobet ? 'Autobet Mode' : `Game #${gameState.gameNumber}`}
                </div>
                <div className="text-sm text-gray-300">
                  Tiles Revealed: <span className="text-game-success">{gameState.tilesRevealed}</span> | 
                  Mines: <span className="text-game-danger">{gameState.minesCount}</span>
                  {gameState.isAutobet && (
                    <div className="text-xs text-game-gold mt-1">
                      Auto Games: {gameState.autobetStats.gamesPlayed} | 
                      Profit: <span className={gameState.autobetStats.currentProfit >= 0 ? 'text-game-success' : 'text-game-danger'}>
                        {gameState.autobetStats.currentProfit >= 0 ? '+' : ''}{gameState.autobetStats.currentProfit.toFixed(8)}
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {/* Fairness Button */}
              <Button
                className="bg-game-accent hover:bg-opacity-80 text-white font-medium py-2 px-4 rounded-lg transition-all duration-200 transform hover:scale-105"
              >
                Fairness
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Game Over Modal */}
      {showGameOver && gameResult && (
        <GameOverModal
          isOpen={showGameOver}
          onClose={() => setShowGameOver(false)}
          gameResult={gameResult}
          onPlayAgain={handlePlayAgain}
        />
      )}
    </div>
  );
}
