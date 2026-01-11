/**
 * Banker's rounding (round half to even)
 * Rounds to the nearest value, with ties rounding to the nearest even number
 */
export function bankerRound(value: number, decimals: number = 2): number {
  const factor = Math.pow(10, decimals);
  const scaled = value * factor;
  
  // Get the integer and fractional parts
  const integerPart = Math.floor(scaled);
  const fractionalPart = scaled - integerPart;
  
  // If exactly halfway (0.5), round to nearest even
  if (Math.abs(fractionalPart - 0.5) < 1e-10) {
    // Round to nearest even integer
    if (integerPart % 2 === 0) {
      return integerPart / factor;
    } else {
      return (integerPart + 1) / factor;
    }
  }
  
  // Otherwise, use standard rounding
  return Math.round(scaled) / factor;
}

