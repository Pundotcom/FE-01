import React, { useState, useMemo, useEffect } from 'react';
import { Button } from 'antd';
import { DollarOutlined, DatabaseOutlined } from '@ant-design/icons';
import { SummaryPanel, FiltersBar, OrdersTable, OrderAllocationDrawer } from '../components';
import { PriceTablePage } from './PriceTablePage';
import { StockSourcesPage } from './StockSourcesPage';
import { Order, OrderType, StockSource, CustomerCredit, AllocationStatus, AllocationSummary } from '../types';
import { autoAssignOrders } from '../utils/autoAssign';
import { bankerRound } from '../utils/rounding';

type PageView = 'main' | 'priceTable' | 'stockSources';

interface AllocationPageProps {
  orders: Order[];
  stockSources: StockSource[];
  customerCredits: CustomerCredit[];
}

export const AllocationPage: React.FC<AllocationPageProps> = ({
  orders: initialOrders,
  stockSources,
  customerCredits,
}) => {
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [searchText, setSearchText] = useState('');
  const [orderTypeFilter, setOrderTypeFilter] = useState<OrderType | 'All'>('All');
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [statusMap, setStatusMap] = useState<Map<string, AllocationStatus>>(new Map());
  const [currentPage, setCurrentPage] = useState<PageView>('main');

  const customerCreditMap = useMemo(() => {
    const map = new Map<string, number>();
    customerCredits.forEach((credit) => {
      map.set(credit.customerId, credit.availableCredit);
    });
    return map;
  }, [customerCredits]);

  const summary: AllocationSummary = useMemo(() => {
    const totalStock = stockSources.reduce((sum, source) => sum + source.remainingStock, 0);
    const allocatedQuantity = orders.reduce((sum, order) => sum + order.allocatedQuantity, 0);
    const remainingStock = Math.max(0, totalStock - allocatedQuantity);

    const usedCreditByCustomer = new Map<string, number>();
    const customersWithOrders = new Set<string>();
    orders.forEach(order => {
      customersWithOrders.add(order.customerId);
      const current = usedCreditByCustomer.get(order.customerId) || 0;
      usedCreditByCustomer.set(order.customerId, current + order.allocatedQuantity);
    });
    
    const totalCredit = Array.from(customersWithOrders).reduce((sum, customerId) => {
      return sum + (customerCreditMap.get(customerId) || 0);
    }, 0);
    
    const usedCredit = Array.from(usedCreditByCustomer.values()).reduce((sum, used) => sum + used, 0);
    const remainingCredit = Math.max(0, totalCredit - usedCredit);

    return {
      totalStock,
      remainingStock,
      allocatedQuantity,
      totalCredit,
      usedCredit,
      remainingCredit,
    };
  }, [orders, stockSources, customerCredits, customerCreditMap]);

  const filteredOrders = useMemo(() => {
    let filtered = orders;

    if (searchText) {
      const searchLower = searchText.toLowerCase();
      filtered = filtered.filter(
        (order) =>
          order.orderId.toLowerCase().includes(searchLower) ||
          order.subOrderId.toLowerCase().includes(searchLower) ||
          order.itemId.toLowerCase().includes(searchLower) ||
          order.customerId.toLowerCase().includes(searchLower) ||
          order.warehouseId.toLowerCase().includes(searchLower) ||
          order.supplierId.toLowerCase().includes(searchLower)
      );
    }

    if (orderTypeFilter !== 'All') {
      filtered = filtered.filter((order) => 
        order.orderType.toUpperCase() === orderTypeFilter.toUpperCase()
      );
    }

    return filtered;
  }, [orders, searchText, orderTypeFilter]);

  useEffect(() => {
    handleAutoAssign();
  }, []);

  const handleAutoAssign = () => {
    try {
      const result = autoAssignOrders(orders, stockSources, customerCreditMap);
      const updatedOrders = orders.map((order) => {
        const allocatedQty = result.allocations.get(order.subOrderId);
        if (allocatedQty !== undefined) {
          return { ...order, allocatedQuantity: allocatedQty };
        }
        return order;
      });

      setOrders(updatedOrders);
      setStatusMap(result.statuses);
    } catch (error) {
      console.error('Auto-assignment failed:', error);
    }
  };

  const handleEditOrder = (order: Order) => {
    setSelectedOrder(order);
    setDrawerOpen(true);
  };

  const handleSaveAllocation = (subOrderId: string, allocatedQuantity: number) => {
    const updatedOrders = orders.map((order) =>
      order.subOrderId === subOrderId
        ? { ...order, allocatedQuantity: bankerRound(allocatedQuantity, 2) }
        : order
    );

    setOrders(updatedOrders);
    
    const order = updatedOrders.find((o) => o.subOrderId === subOrderId);
    if (order) {
      const customerTotalAllocated = updatedOrders
        .filter((o) => o.customerId === order.customerId)
        .reduce((sum, o) => sum + o.allocatedQuantity, 0);
      
      const creditLimit = customerCreditMap.get(order.customerId) || 0;
      const remainingStock = summary.remainingStock;
      const allocationChange = allocatedQuantity - orders.find((o) => o.subOrderId === subOrderId)!.allocatedQuantity;
      
      let status: AllocationStatus = 'OK';
      if (customerTotalAllocated > creditLimit) {
        status = 'credit_exceeded';
      } else if (allocationChange > remainingStock) {
        status = 'stock_exceeded';
      } else if (allocatedQuantity < order.requestedQuantity) {
        status = 'stock_exceeded';
      }

      setStatusMap((prev) => {
        const newMap = new Map(prev);
        newMap.set(subOrderId, status);
        return newMap;
      });
    }
  };

  const handleDrawerClose = () => {
    setDrawerOpen(false);
    setSelectedOrder(null);
  };

  const getCustomerCurrentAllocated = (customerId: string): number => {
    return orders
      .filter((o) => o.customerId === customerId)
      .reduce((sum, o) => sum + o.allocatedQuantity, 0);
  };

  if (currentPage === 'priceTable') {
    return <PriceTablePage onBack={() => setCurrentPage('main')} />;
  }

  if (currentPage === 'stockSources') {
    return <StockSourcesPage stockSources={stockSources} orders={orders} onBack={() => setCurrentPage('main')} />;
  }

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold">Salmon Stock Allocation</h1>
        <div className="flex gap-2">
          <Button
            type="default"
            icon={<DollarOutlined />}
            onClick={() => setCurrentPage('priceTable')}
            size="large"
          >
            View Price Table
          </Button>
          <Button
            type="default"
            icon={<DatabaseOutlined />}
            onClick={() => setCurrentPage('stockSources')}
            size="large"
          >
            View Stock Sources
          </Button>
        </div>
      </div>

      <SummaryPanel summary={summary} stockSources={stockSources} orders={orders} />
      <FiltersBar
        searchText={searchText}
        orderTypeFilter={orderTypeFilter}
        onSearchChange={setSearchText}
        onOrderTypeFilterChange={setOrderTypeFilter}
      />
      <OrdersTable
        orders={filteredOrders}
        statusMap={statusMap}
        customerCredits={customerCreditMap}
        onEditOrder={handleEditOrder}
      />

      <OrderAllocationDrawer
        open={drawerOpen}
        order={selectedOrder}
        remainingStock={summary.remainingStock}
        customerCredit={selectedOrder ? customerCreditMap.get(selectedOrder.customerId) || 0 : 0}
        customerCurrentAllocated={
          selectedOrder ? getCustomerCurrentAllocated(selectedOrder.customerId) : 0
        }
        stockSources={stockSources}
        onClose={handleDrawerClose}
        onSave={handleSaveAllocation}
      />
    </div>
  );
};

