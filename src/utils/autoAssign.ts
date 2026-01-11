import { Order, StockSource, AllocationStatus } from '../types';
import { bankerRound } from './rounding';

export interface AutoAssignResult {
  allocations: Map<string, number>;
  statuses: Map<string, AllocationStatus>;
}

export function autoAssignOrders(
  orders: Order[],
  stockSources: StockSource[],
  customerCredits: Map<string, number>
): AutoAssignResult {
  const allocations = new Map<string, number>();
  const statuses = new Map<string, AllocationStatus>();
  const availableStock = new Map<string, number>();
  stockSources.forEach(source => {
    const key = `${source.warehouseId}-${source.supplierId}`;
    availableStock.set(key, source.remainingStock);
  });
  
  const customerAllocated = new Map<string, number>();
  const sortedOrders = [...orders].sort((a, b) => {
    const typePriority: Record<string, number> = {
      Emergency: 0,
      EMERGENCY: 0,
      Claim: 1,
      CLAIM: 1,
      Overdue: 2,
      OVERDUE: 2,
      Daily: 3,
      DAILY: 3,
    };
    
    const aType = a.orderType.toUpperCase();
    const bType = b.orderType.toUpperCase();
    const priorityDiff = (typePriority[aType] ?? 3) - (typePriority[bType] ?? 3);
    if (priorityDiff !== 0) return priorityDiff;
    return a.createdAt.getTime() - b.createdAt.getTime();
  });
  
  const findStockSource = (order: Order): StockSource | null => {
    const canAllocateFromAny = order.warehouseId === 'WH-000' || order.supplierId === 'SP-000';
    
    if (canAllocateFromAny) {
      const sortedSources = [...stockSources]
        .filter(source => {
          const key = `${source.warehouseId}-${source.supplierId}`;
          return (availableStock.get(key) || 0) > 0;
        })
        .sort((a, b) => {
          const keyA = `${a.warehouseId}-${a.supplierId}`;
          const keyB = `${b.warehouseId}-${b.supplierId}`;
          return (availableStock.get(keyB) || 0) - (availableStock.get(keyA) || 0);
        });
      
      return sortedSources.length > 0 ? sortedSources[0] : null;
    } else {
      return stockSources.find(
        source =>
          source.warehouseId === order.warehouseId &&
          source.supplierId === order.supplierId &&
          (availableStock.get(`${source.warehouseId}-${source.supplierId}`) || 0) > 0
      ) || null;
    }
  };
  
  for (const order of sortedOrders) {
    const creditLimit = customerCredits.get(order.customerId) || 0;
    const currentAllocated = customerAllocated.get(order.customerId) || 0;
    const remainingCredit = creditLimit - currentAllocated;
    
    let allocated = order.allocatedQuantity;
    let status: AllocationStatus = 'OK';
    const requested = order.requestedQuantity - order.allocatedQuantity;
    const maxByCredit = Math.max(0, remainingCredit);
    const maxNeeded = Math.min(requested, maxByCredit);
    
    if (maxNeeded <= 0) {
      if (remainingCredit < 0) {
        status = 'credit_exceeded';
      }
      allocations.set(order.subOrderId, bankerRound(order.allocatedQuantity, 2));
      statuses.set(order.subOrderId, status);
      continue;
    }
    
    const stockAllocations: Array<{ key: string; amount: number }> = [];
    let remainingNeeded = maxNeeded;
    while (remainingNeeded > 0.01) {
      const source = findStockSource(order);
      if (!source) {
        break;
      }
      
      const key = `${source.warehouseId}-${source.supplierId}`;
      const available = availableStock.get(key) || 0;
      
      if (available <= 0) {
        break;
      }
      
      const toAllocate = Math.min(remainingNeeded, available);
      allocated += toAllocate;
      remainingNeeded -= toAllocate;
      availableStock.set(key, available - toAllocate);
      stockAllocations.push({ key, amount: toAllocate });
    }
    
    allocated = bankerRound(allocated, 2);
    
    const newAllocationQuantity = allocated - order.allocatedQuantity;
    const totalCustomerAllocated = currentAllocated + newAllocationQuantity;
    if (totalCustomerAllocated > creditLimit) {
      status = 'credit_exceeded';
      const maxAllowedQuantity = Math.max(0, creditLimit - currentAllocated);
      const excessAllocated = newAllocationQuantity - maxAllowedQuantity;
      let excessToRevert = excessAllocated;
      for (let i = stockAllocations.length - 1; i >= 0 && excessToRevert > 0.01; i--) {
        const allocation = stockAllocations[i];
        const revertAmount = Math.min(allocation.amount, excessToRevert);
        const currentAvailable = availableStock.get(allocation.key) || 0;
        availableStock.set(allocation.key, currentAvailable + revertAmount);
        allocation.amount -= revertAmount;
        excessToRevert -= revertAmount;
        
        if (allocation.amount <= 0.01) {
          stockAllocations.splice(i, 1);
        }
      }
      
      allocated = bankerRound(order.allocatedQuantity + maxAllowedQuantity, 2);
    } else if (allocated < order.requestedQuantity) {
      status = 'stock_exceeded';
    }
    
    allocations.set(order.subOrderId, allocated);
    statuses.set(order.subOrderId, status);
    
    const finalNewAllocationQuantity = allocated - order.allocatedQuantity;
    if (finalNewAllocationQuantity > 0) {
      customerAllocated.set(
        order.customerId,
        currentAllocated + finalNewAllocationQuantity
      );
    }
  }
  
  return { allocations, statuses };
}

