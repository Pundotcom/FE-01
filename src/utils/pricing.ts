import { OrderType, PriceConfig } from '../types';
import { bankerRound } from './rounding';

export function calculatePricePerUnit(
  itemId: string,
  supplierId: string,
  orderType: OrderType,
  priceConfigs: PriceConfig[]
): number {
  if (supplierId === 'SP-000') {
    const defaultConfig = priceConfigs.find(
      (p) => p.itemId === itemId && p.supplierId === 'SP-002'
    ) || priceConfigs.find(p => p.itemId === itemId);
    
    if (defaultConfig) {
      const orderTypeUpper = orderType.toUpperCase() as OrderType;
      const tier = defaultConfig.priceTiers[orderTypeUpper];
      if (tier) {
        return bankerRound(defaultConfig.basePrice * tier.multiplier, 2);
      }
      return bankerRound(defaultConfig.basePrice, 2);
    }
    return 50;
  }

  const config = priceConfigs.find(
    (p) => p.itemId === itemId && p.supplierId === supplierId
  );

  if (!config) {
    return 50;
  }

  const orderTypeUpper = orderType.toUpperCase() as OrderType;
  const tier = config.priceTiers[orderTypeUpper];

  if (tier) {
    return bankerRound(config.basePrice * tier.multiplier, 2);
  }

  return bankerRound(config.basePrice, 2);
}

