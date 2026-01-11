import React from 'react';
import { Table, Tag, Button, Tooltip } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { EditOutlined } from '@ant-design/icons';
import { Order, OrderType, AllocationStatus } from '../types';

interface OrdersTableProps {
  orders: Order[];
  statusMap: Map<string, AllocationStatus>;
  customerCredits: Map<string, number>;
  onEditOrder: (order: Order) => void;
}

export const OrdersTable: React.FC<OrdersTableProps> = ({
  orders,
  statusMap,
  customerCredits,
  onEditOrder,
}) => {
  const customerAllocatedMap = React.useMemo(() => {
    const map = new Map<string, number>();
    orders.forEach(order => {
      const current = map.get(order.customerId) || 0;
      map.set(order.customerId, current + order.allocatedQuantity);
    });
    return map;
  }, [orders]);
  const getStatusTag = (order: Order) => {
    const status = statusMap.get(order.subOrderId);
    if (status === 'credit_exceeded') {
      return <Tag color="red">Credit Exceeded</Tag>;
    } else if (status === 'stock_exceeded') {
      return <Tag color="volcano">Stock Exceeded</Tag>;
    }
    return null;
  };

  const getOrderTypeColor = (type: OrderType) => {
    const typeUpper = type.toUpperCase();
    const colors: Record<string, string> = {
      EMERGENCY: 'red',
      CLAIM: 'orange',
      OVERDUE: 'volcano',
      DAILY: 'blue',
      Emergency: 'red',
      Claim: 'orange',
      Overdue: 'volcano',
      Daily: 'blue',
    };
    return colors[typeUpper] || colors[type] || 'default';
  };

  const columns: ColumnsType<Order> = [
    {
      title: 'Order ID',
      dataIndex: 'orderId',
      key: 'orderId',
      fixed: 'left',
      width: 130,
      sorter: (a, b) => a.orderId.localeCompare(b.orderId),
    },
    {
      title: 'Sub Order ID',
      dataIndex: 'subOrderId',
      key: 'subOrderId',
      fixed: 'left',
      width: 150,
      sorter: (a, b) => a.subOrderId.localeCompare(b.subOrderId),
    },
    {
      title: 'Item ID',
      dataIndex: 'itemId',
      key: 'itemId',
      width: 100,
      sorter: (a, b) => a.itemId.localeCompare(b.itemId),
    },
    {
      title: 'Warehouse ID',
      dataIndex: 'warehouseId',
      key: 'warehouseId',
      width: 120,
      sorter: (a, b) => a.warehouseId.localeCompare(b.warehouseId),
      filters: [
        { text: 'WH-000 (Universal)', value: 'WH-000' },
        { text: 'WH-001', value: 'WH-001' },
        { text: 'WH-002', value: 'WH-002' },
        { text: 'WH-003', value: 'WH-003' },
      ],
      onFilter: (value, record) => record.warehouseId === value,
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
      width: 120,
      sorter: (a, b) => a.supplierId.localeCompare(b.supplierId),
      filters: [
        { text: 'SP-000 (Universal)', value: 'SP-000' },
        { text: 'SP-001', value: 'SP-001' },
        { text: 'SP-002', value: 'SP-002' },
        { text: 'SP-003', value: 'SP-003' },
      ],
      onFilter: (value, record) => record.supplierId === value,
      render: (supplierId: string) => {
        if (supplierId === 'SP-000') {
          return <Tag color="purple">{supplierId} (Universal)</Tag>;
        }
        return supplierId;
      },
    },
    {
      title: 'Customer ID',
      dataIndex: 'customerId',
      key: 'customerId',
      width: 130,
      sorter: (a, b) => a.customerId.localeCompare(b.customerId),
      render: (customerId: string) => {
        const creditLimit = customerCredits.get(customerId) || 0;
        const usedCredit = customerAllocatedMap.get(customerId) || 0;
        const remainingCredit = Math.max(0, creditLimit - usedCredit);
        const creditUsagePercent = creditLimit > 0 ? (usedCredit / creditLimit) * 100 : 0;
        
        return (
          <Tooltip
            title={
              <div>
                <div><strong>Credit Limit:</strong> {creditLimit.toFixed(2)}</div>
                <div><strong>Total Used Credit:</strong> {usedCredit.toFixed(2)}</div>
                <div><strong>Remaining Credit:</strong> {remainingCredit.toFixed(2)}</div>
                <div><strong>Usage:</strong> {creditUsagePercent.toFixed(1)}%</div>
              </div>
            }
          >
            <div>
              <div>{customerId}</div>
              <div style={{ fontSize: '11px', color: remainingCredit < 1000 ? '#cf1322' : '#52c41a' }}>
                Credit: {remainingCredit.toFixed(0)} / {creditLimit.toFixed(0)}
              </div>
            </div>
          </Tooltip>
        );
      },
    },
    {
      title: 'Order Type',
      dataIndex: 'orderType',
      key: 'orderType',
      width: 120,
      filters: [
        { text: 'Emergency', value: 'Emergency' },
        { text: 'EMERGENCY', value: 'EMERGENCY' },
        { text: 'Claim', value: 'Claim' },
        { text: 'CLAIM', value: 'CLAIM' },
        { text: 'Overdue', value: 'Overdue' },
        { text: 'OVERDUE', value: 'OVERDUE' },
        { text: 'Daily', value: 'Daily' },
        { text: 'DAILY', value: 'DAILY' },
      ],
      onFilter: (value, record) => 
        record.orderType.toUpperCase() === String(value).toUpperCase(),
      render: (type: OrderType) => (
        <Tag color={getOrderTypeColor(type)}>{type}</Tag>
      ),
    },
    {
      title: 'Created Time',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 180,
      sorter: (a, b) => a.createdAt.getTime() - b.createdAt.getTime(),
      render: (date: Date) => date.toLocaleString(),
    },
    {
      title: 'Requested Qty',
      dataIndex: 'requestedQuantity',
      key: 'requestedQuantity',
      width: 130,
      sorter: (a, b) => a.requestedQuantity - b.requestedQuantity,
      render: (value: number) => value.toFixed(2),
      align: 'right',
    },
    {
      title: 'Allocated Qty',
      dataIndex: 'allocatedQuantity',
      key: 'allocatedQuantity',
      width: 130,
      sorter: (a, b) => a.allocatedQuantity - b.allocatedQuantity,
      render: (value: number) => value.toFixed(2),
      align: 'right',
    },
    {
      title: 'Remaining Qty',
      key: 'remaining',
      width: 130,
      sorter: (a, b) => 
        (a.requestedQuantity - a.allocatedQuantity) - 
        (b.requestedQuantity - b.allocatedQuantity),
      render: (_: any, record: Order) => {
        const remaining = record.requestedQuantity - record.allocatedQuantity;
        return (
          <span style={{ color: remaining > 0 ? '#cf1322' : '#3f8600' }}>
            {remaining.toFixed(2)}
          </span>
        );
      },
      align: 'right',
    },
    {
      title: 'Price/Unit',
      dataIndex: 'pricePerUnit',
      key: 'pricePerUnit',
      width: 120,
      sorter: (a, b) => a.pricePerUnit - b.pricePerUnit,
      render: (value: number) => value.toFixed(2),
      align: 'right',
    },
    {
      title: 'Status',
      key: 'status',
      width: 150,
      render: (_: any, record: Order) => getStatusTag(record),
    },
    {
      title: 'Action',
      key: 'action',
      fixed: 'right',
      width: 100,
      render: (_: any, record: Order) => (
        <Button
          type="link"
          icon={<EditOutlined />}
          onClick={() => onEditOrder(record)}
        >
          Edit
        </Button>
      ),
    },
  ];

  // Use virtual scrolling for better performance with large datasets
  return (
    <Table<Order>
      columns={columns}
      dataSource={orders}
      rowKey="subOrderId"
      scroll={{ x: 1500, y: 600 }}
      pagination={{
        pageSize: 50,
        showSizeChanger: true,
        showQuickJumper: true,
        showTotal: (total) => `Total ${total} orders`,
        pageSizeOptions: ['20', '50', '100', '200'],
      }}
      size="small"
    />
  );
};

