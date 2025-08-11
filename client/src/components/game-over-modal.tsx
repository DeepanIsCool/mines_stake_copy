import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface GameOverModalProps {
  isOpen: boolean;
  onClose: () => void;
  gameResult: {
    isWin: boolean;
    payout: number;
    multiplier: number;
    betAmount: string;
  };
  onPlayAgain: () => void;
}

export default function GameOverModal({ 
  isOpen, 
  onClose, 
  gameResult, 
  onPlayAgain 
}: GameOverModalProps) {
  const handlePlayAgain = () => {
    onPlayAgain();
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-game-secondary border-game-neutral-600 text-white max-w-md mx-4">
        <DialogHeader>
          <DialogTitle className="sr-only">Game Over</DialogTitle>
        </DialogHeader>
        
        <div className="text-center p-4">
          <div className="text-6xl mb-4">
            {gameResult.isWin ? '💎' : '💣'}
          </div>
          
          <h3 className={`text-2xl font-bold mb-2 ${
            gameResult.isWin ? 'text-game-success' : 'text-game-danger'
          }`}>
            {gameResult.isWin ? 'You Won!' : 'Game Over!'}
          </h3>
          
          <p className="text-gray-300 mb-6">
            {gameResult.isWin 
              ? 'You successfully avoided the mines and won big!' 
              : 'You hit a mine! Better luck next time.'
            }
          </p>
          
          <div className="bg-game-neutral-700 rounded-lg p-4 mb-6">
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Bet Amount:</span>
              <span className="text-white">{gameResult.betAmount}</span>
            </div>
            <div className="flex justify-between items-center mb-2">
              <span className="text-gray-400">Multiplier:</span>
              <span className="text-game-gold">{gameResult.multiplier.toFixed(2)}×</span>
            </div>
            <div className="flex justify-between items-center border-t border-game-neutral-600 pt-2">
              <span className="text-gray-400">Total Payout:</span>
              <span className={`font-bold text-lg ${
                gameResult.isWin ? 'text-game-success' : 'text-game-danger'
              }`}>
                {gameResult.payout.toFixed(8)}
              </span>
            </div>
          </div>
          
          <Button
            onClick={handlePlayAgain}
            className="w-full bg-game-success hover:bg-opacity-90 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-200 transform hover:scale-105"
          >
            Play Again
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
