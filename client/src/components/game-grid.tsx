import { useState } from "react";

interface GameGridProps {
  onTileClick: (tileIndex: number) => void;
  revealedTiles: number[];
  minePositions: number[];
  isPlaying: boolean;
  isRevealing: boolean;
}

interface TileProps {
  index: number;
  isRevealed: boolean;
  content: 'hidden' | 'gem' | 'mine';
  onClick: () => void;
  isClickable: boolean;
}

function Tile({ index, isRevealed, content, onClick, isClickable }: TileProps) {
  const [isAnimating, setIsAnimating] = useState(false);

  const handleClick = () => {
    if (!isClickable || isRevealed) return;
    
    setIsAnimating(true);
    setTimeout(() => setIsAnimating(false), 600);
    onClick();
  };

  const getTileClasses = () => {
    let classes = "tile-3d w-16 h-16 lg:w-20 lg:h-20 rounded-xl shadow-tile flex items-center justify-center border transition-all duration-300 ";
    
    if (isRevealed) {
      classes += "tile-revealed ";
      if (content === 'gem') {
        classes += "bg-gradient-to-br from-game-success to-green-500 shadow-glow-green border-2 border-game-success ";
      } else if (content === 'mine') {
        classes += "bg-gradient-to-br from-game-danger to-red-600 shadow-glow-red border-2 border-game-danger ";
      }
    } else {
      classes += "bg-gradient-to-br from-game-neutral-500 to-game-neutral-600 border-game-neutral-400 hover:border-game-accent hover:shadow-tile-hover ";
      if (isClickable) {
        classes += "cursor-pointer ";
      } else {
        classes += "cursor-not-allowed opacity-50 ";
      }
    }
    
    if (isAnimating) {
      classes += "animate-flip ";
    }
    
    return classes;
  };

  const renderContent = () => {
    if (!isRevealed) return null;
    
    if (content === 'gem') {
      return (
        <svg 
          className="w-8 h-8 lg:w-10 lg:h-10 text-white gem-glow" 
          fill="currentColor" 
          viewBox="0 0 24 24"
        >
          <path d="M6 2l3 4h6l3-4v4l-3 14-3-4-3 4L6 6V2zm1.5 4.5L9 4h6l1.5 2.5L12 12 7.5 6.5z"/>
        </svg>
      );
    }
    
    if (content === 'mine') {
      return (
        <svg 
          className="w-8 h-8 lg:w-10 lg:h-10 text-white mine-glow" 
          fill="currentColor" 
          viewBox="0 0 24 24"
        >
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8zm1-13h-2v6h2V7zm0 8h-2v2h2v-2z"/>
        </svg>
      );
    }
    
    return null;
  };

  return (
    <div 
      className={getTileClasses()}
      onClick={handleClick}
    >
      {renderContent()}
    </div>
  );
}

export default function GameGrid({ 
  onTileClick, 
  revealedTiles, 
  minePositions, 
  isPlaying, 
  isRevealing 
}: GameGridProps) {
  const tiles = Array.from({ length: 25 }, (_, index) => {
    const isRevealed = revealedTiles.includes(index);
    const isMine = minePositions.includes(index);
    const content = isRevealed ? (isMine ? 'mine' : 'gem') : 'hidden';
    const isClickable = isPlaying && !isRevealing && !isRevealed;

    return (
      <Tile
        key={index}
        index={index}
        isRevealed={isRevealed}
        content={content}
        onClick={() => onTileClick(index)}
        isClickable={isClickable}
      />
    );
  });

  return (
    <div className="grid grid-cols-5 gap-3 p-6 bg-game-neutral-700 rounded-2xl shadow-2xl">
      {tiles}
    </div>
  );
}
