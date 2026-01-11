import React, { useMemo } from 'react';
import { Card, Statistic, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { StockSource, AllocationSummary, Order } from '../types';

interface SummaryPanelProps {
  summary: AllocationSummary;
  stockSources: StockSource[];
  orders: Order[];
}

export const SummaryPanel: React.FC<SummaryPanelProps> = ({ summary, stockSources, orders }) => {
  const stockUsage = useMemo(() => {
    const usage = new Map<string, number>();
    orders.forEach(order => {
      if (order.allocatedQuantity > 0) {
        const key = `${order.warehouseId}-${order.supplierId}`;
        usage.set(key, (usage.get(key) || 0) + order.allocatedQuantity);
      }
    });
    return usage;
  }, [orders]);

  const stockSourcesWithRemaining = useMemo(() => {
    return stockSources.map(source => {
      const key = `${source.warehouseId}-${source.supplierId}`;
      const used = stockUsage.get(key) || 0;
      const remaining = Math.max(0, source.remainingStock - used);
      return {
        ...source,
        remainingStock: remaining,
        originalStock: source.remainingStock,
        usedStock: used,
      };
    });
  }, [stockSources, stockUsage]);

  const sortedStockSources = [...stockSourcesWithRemaining].sort((a, b) => b.remainingStock - a.remainingStock);

  const stockColumns: ColumnsType<StockSource> = [
    {
      title: 'Warehouse ID',
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      width: 150,
      render: (warehouseId: string) => {
        if (warehouseId === 'WH-000') {
          return <Tag color="purple">{warehouseId} (Universal)</Tag>;
        }
        return warehouseId;
      },
    },
    {
      title: 'Supplier ID',
      dataIndex: 'supplierId',
      key: 'supplierId',
      width: 150,
      render: (supplierId: string) => {
        if (supplierId === 'SP-000') {
          return <Tag color="purple">{supplierId} (Universal)</Tag>;
        }
        return supplierId;
      },
    },
    {
      title: 'Remaining Stock',
      dataIndex: 'remainingStock',
      key: 'remainingStock',
      width: 200,
      sorter: (a, b) => b.remainingStock - a.remainingStock,
      defaultSortOrder: 'descend',
      render: (value: number, record: any) => (
        <div>
          <span style={{ 
            color: value < 100 ? '#cf1322' : value < 500 ? '#faad14' : '#3f8600',
            fontWeight: 'bold'
          }}>
            {value.toFixed(2)}
          </span>
          {record.usedStock > 0 && (
            <div style={{ fontSize: '11px', color: '#999' }}>
              (Used: {record.usedStock.toFixed(2)} / Original: {record.originalStock.toFixed(2)})
            </div>
          )}
        </div>
      ),
      align: 'right',
    },
  ];

  return (
    <div className="mb-4 space-y-4">
      <Card>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
          <Statistic
            title="Remaining Stock"
            value={summary.remainingStock}
            precision={2}
            valueStyle={{ color: summary.remainingStock < 1000 ? '#cf1322' : '#3f8600' }}
          />
          <Statistic
            title="Allocated Quantity"
            value={summary.allocatedQuantity}
            precision={2}
            valueStyle={{ color: '#1890ff' }}
          />
          <Statistic
            title="Total Credit"
            value={summary.totalCredit}
            precision={2}
            valueStyle={{ color: '#595959' }}
          />
          <Statistic
            title="Used Credit"
            value={summary.usedCredit}
            precision={2}
            valueStyle={{ color: '#722ed1' }}
          />
          <Statistic
            title="Remaining Credit"
            value={summary.remainingCredit}
            precision={2}
            valueStyle={{ color: summary.remainingCredit < 1000 ? '#cf1322' : '#3f8600' }}
          />
        </div>
      </Card>

      <Card title="Stock Sources (Sorted by Highest Remaining Stock)" size="small">
        <Table<StockSource>
          columns={stockColumns}
          dataSource={sortedStockSources}
          rowKey={(record) => `${record.warehouseId}-${record.supplierId}`}
          pagination={false}
          size="small"
        />
      </Card>
    </div>
  );
};

