export function calculateMultiplier(revealedCount: number, minesCount: number): number {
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

export function calculateNextPayout(betAmount: string, multiplier: number): number {
  return parseFloat(betAmount) * multiplier;
}

export function generateMinePositions(count: number): number[] {
  const positions = new Set<number>();
  while (positions.size < count) {
    positions.add(Math.floor(Math.random() * 25));
  }
  return Array.from(positions);
}

export function formatBetAmount(amount: string): string {
  const num = parseFloat(amount);
  if (isNaN(num)) return "0.00000000";
  return num.toFixed(8);
}

export function validateBetAmount(amount: string): boolean {
  const num = parseFloat(amount);
  return !isNaN(num) && num > 0;
}
