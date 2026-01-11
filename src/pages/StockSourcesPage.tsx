import React, { useMemo } from 'react';
import { Button, Card, Table, Tag } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import type { ColumnsType } from 'antd/es/table';
import { StockSource, Order } from '../types';

interface StockSourcesPageProps {
  stockSources: StockSource[];
  orders: Order[];
  onBack: () => void;
}

export const StockSourcesPage: React.FC<StockSourcesPageProps> = ({ stockSources, orders, onBack }) => {
  // Calculate actual remaining stock after allocations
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

  // Calculate remaining stock per source
  const stockSourcesWithRemaining = useMemo(() => {
    return stockSources.map(source => {
      const key = `${source.warehouseId}-${source.supplierId}`;
      const used = stockUsage.get(key) || 0;
      const remaining = Math.max(0, source.remainingStock - used);
      
      return {
        ...source,
        initialStock: source.remainingStock + used,
        usedStock: used,
        remainingStock: remaining,
        usagePercent: source.remainingStock > 0 
          ? ((used / (source.remainingStock + used)) * 100).toFixed(1)
          : '0.0',
      };
    }).sort((a, b) => b.remainingStock - a.remainingStock);
  }, [stockSources, stockUsage]);

  const columns: ColumnsType<typeof stockSourcesWithRemaining[0]> = [
    {
      title: 'Warehouse ID',
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      width: 150,
      render: (value: string) => (
        <Tag color={value === 'WH-000' ? 'purple' : 'blue'}>{value}</Tag>
      ),
    },
    {
      title: 'Supplier ID',
      dataIndex: 'supplierId',
      key: 'supplierId',
      width: 150,
      render: (value: string) => (
        <Tag color={value === 'SP-000' ? 'purple' : 'green'}>{value}</Tag>
      ),
    },
    {
      title: 'Initial Stock',
      dataIndex: 'initialStock',
      key: 'initialStock',
      width: 130,
      align: 'right',
      render: (value: number) => value.toFixed(2),
    },
    {
      title: 'Used Stock',
      dataIndex: 'usedStock',
      key: 'usedStock',
      width: 130,
      align: 'right',
      render: (value: number) => (
        <span style={{ color: value > 0 ? '#1890ff' : '#999' }}>
          {value.toFixed(2)}
        </span>
      ),
    },
    {
      title: 'Remaining Stock',
      dataIndex: 'remainingStock',
      key: 'remainingStock',
      width: 150,
      align: 'right',
      sorter: (a, b) => a.remainingStock - b.remainingStock,
      render: (value: number) => {
        let color = '#52c41a'; // green
        if (value < 100) color = '#cf1322'; // red
        else if (value < 300) color = '#faad14'; // orange
        
        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {value.toFixed(2)}
          </span>
        );
      },
    },
    {
      title: 'Usage %',
      dataIndex: 'usagePercent',
      key: 'usagePercent',
      width: 120,
      align: 'right',
      sorter: (a, b) => parseFloat(a.usagePercent) - parseFloat(b.usagePercent),
      render: (value: string) => {
        const percent = parseFloat(value);
        let color = '#52c41a'; // green
        if (percent > 80) color = '#cf1322'; // red
        else if (percent > 50) color = '#faad14'; // orange
        
        return (
          <span style={{ color, fontWeight: 'bold' }}>
            {value}%
          </span>
        );
      },
    },
  ];

  const totalInitial = stockSourcesWithRemaining.reduce((sum, s) => sum + s.initialStock, 0);
  const totalUsed = stockSourcesWithRemaining.reduce((sum, s) => sum + s.usedStock, 0);
  const totalRemaining = stockSourcesWithRemaining.reduce((sum, s) => sum + s.remainingStock, 0);

  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Stock Sources</h1>
          <p className="text-gray-500 mt-1">แสดงสถานะ Stock ของแต่ละ Warehouse-Supplier</p>
        </div>
        <Button
          type="default"
          icon={<ArrowLeftOutlined />}
          onClick={onBack}
          size="large"
        >
          Back to Main
        </Button>
      </div>

      <Card className="mb-4">
        <div className="grid grid-cols-3 gap-4">
          <div>
            <div className="text-gray-500 text-sm">Total Initial Stock</div>
            <div className="text-2xl font-bold">{totalInitial.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-gray-500 text-sm">Total Used Stock</div>
            <div className="text-2xl font-bold text-blue-600">{totalUsed.toFixed(2)}</div>
          </div>
          <div>
            <div className="text-gray-500 text-sm">Total Remaining Stock</div>
            <div className="text-2xl font-bold text-green-600">{totalRemaining.toFixed(2)}</div>
          </div>
        </div>
      </Card>

      <Card title="Stock Sources Detail">
        <Table
          columns={columns}
          dataSource={stockSourcesWithRemaining}
          rowKey={(record) => `${record.warehouseId}-${record.supplierId}`}
          pagination={false}
          scroll={{ x: 800 }}
          size="small"
          bordered
        />
      </Card>
    </div>
  );
};

