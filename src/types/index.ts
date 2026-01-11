export type OrderType = 'Emergency' | 'Claim' | 'Overdue' | 'Daily' | 'EMERGENCY' | 'CLAIM' | 'OVERDUE' | 'DAILY';

export type AllocationStatus = 'OK' | 'credit_exceeded' | 'stock_exceeded';

export interface Order {
  orderId: string; // Main order ID (e.g., ORDER-0001)
  subOrderId: string; // Sub order ID (e.g., ORDER-0001-001)
  itemId: string; // Item ID (e.g., Item-1)
  customerId: string;
  orderType: OrderType;
  createdAt: Date;
  requestedQuantity: number;
  allocatedQuantity: number;
  warehouseId: string;
  supplierId: string;
  pricePerUnit: number;
  remark?: string; // Optional remark field
}

export interface StockSource {
  warehouseId: string;
  supplierId: string;
  remainingStock: number;
}

export interface CustomerCredit {
  customerId: string;
  availableCredit: number;
}

export interface AllocationSummary {
  totalStock: number;
  remainingStock: number;
  allocatedQuantity: number;
  totalCredit: number;
  usedCredit: number;
  remainingCredit: number;
}

export interface PriceConfig {
  itemId: string;
  supplierId: string;
  basePrice: number;
  priceTiers: {
    [key in OrderType]?: {
      multiplier: number; 
      percentage: string; 
    };
  };
}

export interface PriceTier {
  multiplier: number; 
  percentage: string; 
}

