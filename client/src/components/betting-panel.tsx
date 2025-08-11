import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface BettingPanelProps {
  gameMode: 'manual' | 'auto';
  onGameModeChange: (mode: 'manual' | 'auto') => void;
  isPlaying: boolean;
  isLoading: boolean;
  onStartGame: (betAmount: string, minesCount: number) => void;
  onStartAutobet: (config: AutobetConfig) => void;
  onRandomTile: () => void;
  gameStats?: {
    gamesPlayed: number;
    gamesWon: number;
    totalProfit: number;
    bestMultiplier: number;
  };
  currentMultiplier: number;
  totalProfit: number;
  gamesPlayed: number;
}

interface AutobetConfig {
  betAmount: string;
  numberOfBets: number;
  stopOnProfit: string;
  stopOnLoss: string;
  selectedTiles: number[];
}

export default function BettingPanel({
  gameMode,
  onGameModeChange,
  isPlaying,
  isLoading,
  onStartGame,
  onStartAutobet,
  onRandomTile,
  gameStats,
  currentMultiplier,
  totalProfit,
  gamesPlayed
}: BettingPanelProps) {
  const [betAmount, setBetAmount] = useState("0.00000000");
  const [minesCount, setMinesCount] = useState(3);
  
  // Auto betting state
  const [numberOfBets, setNumberOfBets] = useState(0);
  const [stopOnProfit, setStopOnProfit] = useState("0.00000000");
  const [stopOnLoss, setStopOnLoss] = useState("0.00000000");
  const [selectedTiles, setSelectedTiles] = useState<number[]>([]);
  const [isSelectingTiles, setIsSelectingTiles] = useState(false);

  const handleStartGame = () => {
    if (!isPlaying && !isLoading) {
      onStartGame(betAmount, minesCount);
    }
  };

  const handleBetAmountChange = (value: string) => {
    // Only allow numeric input
    if (/^\d*\.?\d*$/.test(value)) {
      setBetAmount(value);
    }
  };

  const adjustBetAmount = (multiplier: number) => {
    const currentAmount = parseFloat(betAmount) || 0;
    const newAmount = currentAmount * multiplier;
    setBetAmount(newAmount.toFixed(8));
  };

  const handleTileSelection = (tileIndex: number) => {
    if (selectedTiles.includes(tileIndex)) {
      setSelectedTiles(selectedTiles.filter(index => index !== tileIndex));
    } else {
      setSelectedTiles([...selectedTiles, tileIndex]);
    }
  };

  const handleStartAutobet = () => {
    if (gameMode === 'auto' && selectedTiles.length > 0) {
      onStartAutobet({
        betAmount,
        numberOfBets,
        stopOnProfit,
        stopOnLoss,
        selectedTiles
      });
    }
  };

  const toggleTileSelection = () => {
    setIsSelectingTiles(!isSelectingTiles);
    if (!isSelectingTiles) {
      setSelectedTiles([]);
    }
  };

  return (
    <div className="w-full lg:w-80 bg-game-secondary border-r border-game-neutral-600 p-6 space-y-6">
      {/* Game Mode Toggle */}
      <div className="gradient-border">
        <div className="p-4">
          <div className="flex bg-game-neutral-700 rounded-lg p-1">
            <button
              onClick={() => onGameModeChange('manual')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-200 ${
                gameMode === 'manual' 
                  ? 'bg-game-accent text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-game-neutral-600'
              }`}
            >
              Manual
            </button>
            <button
              onClick={() => onGameModeChange('auto')}
              className={`flex-1 py-2 px-4 rounded-md font-medium transition-all duration-200 ${
                gameMode === 'auto' 
                  ? 'bg-game-accent text-white' 
                  : 'text-gray-400 hover:text-white hover:bg-game-neutral-600'
              }`}
            >
              Auto
            </button>
          </div>
        </div>
      </div>

      {/* Bet Amount */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-300">Bet Amount</Label>
        <div className="relative">
          <Input
            type="text"
            value={betAmount}
            onChange={(e) => handleBetAmountChange(e.target.value)}
            className="w-full bg-game-neutral-700 border-game-neutral-600 text-white placeholder-gray-400 focus:border-game-accent focus:ring-game-accent pr-20"
            placeholder="0.00000000"
            disabled={isPlaying}
          />
          <div className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center space-x-2">
            <button 
              onClick={() => adjustBetAmount(0.5)}
              className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
              disabled={isPlaying}
            >
              ½
            </button>
            <button 
              onClick={() => adjustBetAmount(2)}
              className="text-gray-400 hover:text-white transition-colors duration-200 text-sm"
              disabled={isPlaying}
            >
              2×
            </button>
          </div>
        </div>
        <div className="text-right text-xs text-gray-400">$0.00</div>
      </div>

      {/* Mines Count */}
      <div className="space-y-3">
        <Label className="text-sm font-medium text-gray-300">Mines</Label>
        <Select 
          value={minesCount.toString()} 
          onValueChange={(value) => setMinesCount(parseInt(value))}
          disabled={isPlaying}
        >
          <SelectTrigger className="w-full bg-game-neutral-700 border-game-neutral-600 text-white focus:border-game-accent focus:ring-game-accent">
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="bg-game-neutral-700 border-game-neutral-600">
            <SelectItem value="3">3</SelectItem>
            <SelectItem value="5">5</SelectItem>
            <SelectItem value="10">10</SelectItem>
            <SelectItem value="15">15</SelectItem>
            <SelectItem value="20">20</SelectItem>
            <SelectItem value="24">24</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Auto Mode Settings */}
      {gameMode === 'auto' && (
        <div className="space-y-4">
          {/* Number of Bets */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-300">Number of Bets</Label>
            <div className="relative">
              <Input
                type="number"
                value={numberOfBets}
                onChange={(e) => setNumberOfBets(parseInt(e.target.value) || 0)}
                className="w-full bg-game-neutral-700 border-game-neutral-600 text-white placeholder-gray-400 focus:border-game-accent focus:ring-game-accent"
                placeholder="0 for infinite"
                disabled={isPlaying}
              />
              <span className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400">
                {numberOfBets === 0 ? '∞' : ''}
              </span>
            </div>
          </div>

          {/* Stop Conditions */}
          <div className="space-y-3">
            <div>
              <Label className="text-sm font-medium text-gray-300">Stop on Profit</Label>
              <div className="relative mt-2">
                <Input
                  type="text"
                  value={stopOnProfit}
                  onChange={(e) => setStopOnProfit(e.target.value)}
                  className="w-full bg-game-neutral-700 border-game-neutral-600 text-white placeholder-gray-400 focus:border-game-accent focus:ring-game-accent"
                  placeholder="0.00000000"
                  disabled={isPlaying}
                />
              </div>
              <div className="text-right text-xs text-gray-400 mt-1">$0.00</div>
            </div>
            
            <div>
              <Label className="text-sm font-medium text-gray-300">Stop on Loss</Label>
              <div className="relative mt-2">
                <Input
                  type="text"
                  value={stopOnLoss}
                  onChange={(e) => setStopOnLoss(e.target.value)}
                  className="w-full bg-game-neutral-700 border-game-neutral-600 text-white placeholder-gray-400 focus:border-game-accent focus:ring-game-accent"
                  placeholder="0.00000000"
                  disabled={isPlaying}
                />
              </div>
              <div className="text-right text-xs text-gray-400 mt-1">$0.00</div>
            </div>
          </div>

          {/* Tile Selection */}
          <div className="space-y-3">
            <Label className="text-sm font-medium text-gray-300">Auto Tile Selection</Label>
            <div className="grid grid-cols-5 gap-1 p-3 bg-game-neutral-700 rounded-lg">
              {Array.from({ length: 25 }, (_, index) => (
                <button
                  key={index}
                  onClick={() => handleTileSelection(index)}
                  disabled={isPlaying}
                  className={`w-8 h-8 rounded border-2 transition-all duration-200 text-xs font-medium ${
                    selectedTiles.includes(index)
                      ? 'bg-game-accent border-game-accent text-white shadow-glow'
                      : 'bg-game-neutral-600 border-game-neutral-500 text-gray-400 hover:border-game-accent hover:text-white'
                  } ${isPlaying ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                >
                  {index + 1}
                </button>
              ))}
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-gray-400">Selected: {selectedTiles.length} tiles</span>
              <Button
                size="sm"
                variant="outline"
                onClick={() => setSelectedTiles([])}
                disabled={isPlaying || selectedTiles.length === 0}
                className="h-6 px-2 text-xs"
              >
                Clear
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Mode - Random Tile Button */}
      {gameMode === 'manual' && isPlaying && (
        <Button
          onClick={onRandomTile}
          className="w-full bg-game-gold hover:bg-opacity-90 text-black font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98] mb-2"
        >
          Pick Random Tile
        </Button>
      )}

      {/* Action Button */}
      <Button
        onClick={gameMode === 'manual' ? handleStartGame : handleStartAutobet}
        disabled={isPlaying || isLoading || (gameMode === 'auto' && selectedTiles.length === 0)}
        className="w-full bg-game-success hover:bg-opacity-90 text-white font-semibold py-4 px-6 rounded-lg shadow-glow-green transition-all duration-200 transform hover:scale-[1.02] active:scale-[0.98]"
      >
        {isLoading ? 'Starting...' : isPlaying ? 'Playing...' : 
         gameMode === 'auto' ? (selectedTiles.length === 0 ? 'Select Tiles First' : 'Start Autobet') : 'Bet'}
      </Button>

      {/* Game Stats */}
      <div className="border-t border-game-neutral-600 pt-4 space-y-2">
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Profit</span>
          <span className="text-game-success">+{totalProfit.toFixed(8)}</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Multiplier</span>
          <span className="text-game-gold neon-text">{currentMultiplier.toFixed(2)}×</span>
        </div>
        <div className="flex justify-between text-sm">
          <span className="text-gray-400">Games Played</span>
          <span className="text-white">{gamesPlayed}</span>
        </div>
      </div>
    </div>
  );
}
