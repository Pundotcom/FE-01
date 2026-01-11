import { Order, StockSource, CustomerCredit, OrderType, PriceConfig } from '../types';
import { calculatePricePerUnit } from '../utils/pricing';

const suppliers = ['SP-001', 'SP-002', 'SP-003', 'SP-000'];
const items = ['Item-1', 'Item-2', 'Item-3', 'Item-4', 'Item-5'];

/**
 * Generate example data to demonstrate Priority allocation
 * Specifically for WH-001-SP-001 to show Priority working
 */
export function generateExampleOrders(): Order[] {
  const orders: Order[] = [];
  const baseDate = new Date('2025-01-01');
  
  const exampleData = [
    // WH-001-SP-001 orders - demonstrate Priority (EMERGENCY > CLAIM > OVERDUE > DAILY, FIFO)
    // Stock: WH-001-SP-001 = 150 (EMERGENCY 50 + CLAIM 20 + DAILY 30 + DAILY 50 = 150)
    {
      orderId: 'ORDER-0001',
      subOrderId: 'ORDER-0001-001',
      itemId: 'Item-1',
      warehouseId: 'WH-001',
      supplierId: 'SP-001',
      request: 50,
      type: 'EMERGENCY' as OrderType,
      createDate: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0001',
    },
    {
      orderId: 'ORDER-0002',
      subOrderId: 'ORDER-0002-001',
      itemId: 'Item-2',
      warehouseId: 'WH-001',
      supplierId: 'SP-001',
      request: 50,
      type: 'CLAIM' as OrderType,
      createDate: new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0002',
    },
    {
      orderId: 'ORDER-0003',
      subOrderId: 'ORDER-0003-001',
      itemId: 'Item-3',
      warehouseId: 'WH-001',
      supplierId: 'SP-001',
      request: 30,
      type: 'DAILY' as OrderType,
      createDate: new Date(baseDate.getTime() + 0 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0003',
    },
    {
      orderId: 'ORDER-0004',
      subOrderId: 'ORDER-0004-001',
      itemId: 'Item-4',
      warehouseId: 'WH-001',
      supplierId: 'SP-001',
      request: 50,
      type: 'DAILY' as OrderType,
      createDate: new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0004',
    },
    
    // WH-002-SP-002 orders
    {
      orderId: 'ORDER-0005',
      subOrderId: 'ORDER-0005-001',
      itemId: 'Item-1',
      warehouseId: 'WH-002',
      supplierId: 'SP-002',
      request: 40,
      type: 'EMERGENCY' as OrderType,
      createDate: new Date(baseDate.getTime() + 2 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0001',
    },
    {
      orderId: 'ORDER-0006',
      subOrderId: 'ORDER-0006-001',
      itemId: 'Item-2',
      warehouseId: 'WH-002',
      supplierId: 'SP-002',
      request: 60,
      type: 'CLAIM' as OrderType,
      createDate: new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0002',
    },
    {
      orderId: 'ORDER-0009',
      subOrderId: 'ORDER-0009-001',
      itemId: 'Item-3',
      warehouseId: 'WH-002',
      supplierId: 'SP-002',
      request: 80,
      type: 'DAILY' as OrderType,
      createDate: new Date(baseDate.getTime() + 1 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0003',
    },
    {
      orderId: 'ORDER-0010',
      subOrderId: 'ORDER-0010-001',
      itemId: 'Item-4',
      warehouseId: 'WH-002',
      supplierId: 'SP-002',
      request: 45,
      type: 'OVERDUE' as OrderType,
      createDate: new Date(baseDate.getTime() + 0 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0004',
    },
    
    // Universal Source examples (WH-000 or SP-000)
    {
      orderId: 'ORDER-0007',
      subOrderId: 'ORDER-0007-001',
      itemId: 'Item-5',
      warehouseId: 'WH-000',
      supplierId: 'SP-001',
      request: 60,
      type: 'EMERGENCY' as OrderType,
      createDate: new Date(baseDate.getTime() + 4 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0005',
    },
    {
      orderId: 'ORDER-0008',
      subOrderId: 'ORDER-0008-001',
      itemId: 'Item-1',
      warehouseId: 'WH-002',
      supplierId: 'SP-000',
      request: 50,
      type: 'CLAIM' as OrderType,
      createDate: new Date(baseDate.getTime() + 5 * 24 * 60 * 60 * 1000),
      customerId: 'CT-0006',
    },
  ];

  // Get price configs for calculating price
  const priceConfigs = generatePriceConfigs();

  // Convert to Order format
  exampleData.forEach((data) => {
    const pricePerUnit = calculatePricePerUnit(
      data.itemId,
      data.supplierId,
      data.type,
      priceConfigs
    );

    orders.push({
      orderId: data.orderId,
      subOrderId: data.subOrderId,
      itemId: data.itemId,
      customerId: data.customerId,
      orderType: data.type,
      createdAt: data.createDate,
      requestedQuantity: data.request,
      allocatedQuantity: 0,
      warehouseId: data.warehouseId,
      supplierId: data.supplierId,
      pricePerUnit,
    });
  });

  return orders;
}

export function generateMockStockSources(): StockSource[] {
  return [
    { warehouseId: 'WH-001', supplierId: 'SP-001', remainingStock: 150 },
    { warehouseId: 'WH-002', supplierId: 'SP-002', remainingStock: 200 },
    { warehouseId: 'WH-003', supplierId: 'SP-003', remainingStock: 300 },
    { warehouseId: 'WH-001', supplierId: 'SP-002', remainingStock: 100 },
  ];
}

export function generateMockCustomerCredits(customerCount: number = 500): CustomerCredit[] {
  const credits: CustomerCredit[] = [];
  const customerIds = new Set<string>();

  // Add example customer IDs from the sample data with high credit limits
  customerIds.add('CT-0001');
  customerIds.add('CT-0002');
  customerIds.add('CT-0003');
  customerIds.add('CT-0004');
  customerIds.add('CT-0005');
  customerIds.add('CT-0006');

  // Generate additional unique customer IDs
  for (let i = 1; i <= customerCount; i++) {
    customerIds.add(`CT-${String(i).padStart(4, '0')}`);
  }

  customerIds.forEach((customerId) => {
    const credit = 100;
    
    credits.push({
      customerId,
      availableCredit: credit,
    });
  });

  return credits;
}

function getStandardPriceTiers() {
  return {
    EMERGENCY: {
      multiplier: 1.25,
      percentage: '125%',
    },
    Emergency: {
      multiplier: 1.25,
      percentage: '125%',
    },
    CLAIM: {
      multiplier: 0,
      percentage: '0%',
    },
    Claim: {
      multiplier: 0,
      percentage: '0%',
    },
    OVERDUE: {
      multiplier: 1.0,
      percentage: '100%',
    },
    Overdue: {
      multiplier: 1.0,
      percentage: '100%',
    },
    OVER_DUE: {
      multiplier: 1.0,
      percentage: '100%',
    },
    DAILY: {
      multiplier: 1.0,
      percentage: '100%',
    },
    Daily: {
      multiplier: 1.0,
      percentage: '100%',
    },
  };
}

const supplierBasePrices: Record<string, number> = {
  'SP-001': 100,
  'SP-002': 50,
  'SP-003': 75,
};

export function generatePriceConfigs(): PriceConfig[] {
  const standardTiers = getStandardPriceTiers();
  const configs: PriceConfig[] = [];
  const priceSuppliers = suppliers.filter(s => s !== 'SP-000');
  
  items.forEach(itemId => {
    priceSuppliers.forEach(supplierId => {
      const basePrice = supplierBasePrices[supplierId] || 50;
      
      configs.push({
        itemId,
        supplierId,
        basePrice,
        priceTiers: standardTiers,
      });
    });
  });

  return configs;
}

