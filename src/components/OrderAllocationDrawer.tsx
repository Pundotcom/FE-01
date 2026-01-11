import React, { useEffect, useState } from 'react';
import { Drawer, Form, InputNumber, Button, Alert, Space, Typography, Tag } from 'antd';
import { Order, StockSource } from '../types';
import { bankerRound } from '../utils/rounding';

const { Title, Text } = Typography;

interface OrderAllocationDrawerProps {
  open: boolean;
  order: Order | null;
  remainingStock: number;
  customerCredit: number;
  customerCurrentAllocated: number;
  stockSources: StockSource[];
  onClose: () => void;
  onSave: (subOrderId: string, allocatedQuantity: number) => void;
}

export const OrderAllocationDrawer: React.FC<OrderAllocationDrawerProps> = ({
  open,
  order,
  remainingStock,
  customerCredit,
  customerCurrentAllocated,
  stockSources,
  onClose,
  onSave,
}) => {
  const [form] = Form.useForm();
  const [validationErrors, setValidationErrors] = useState<string[]>([]);
  const [allocatedQty, setAllocatedQty] = useState<number>(0);

  useEffect(() => {
    if (order) {
      setAllocatedQty(order.allocatedQuantity);
      form.setFieldsValue({
        allocatedQuantity: order.allocatedQuantity,
      });
      validateAllocation(order.allocatedQuantity);
    }
  }, [order, form]);

  const validateAllocation = (quantity: number): boolean => {
    const errors: string[] = [];

    if (!order) {
      return false;
    }

    const quantityRounded = bankerRound(quantity, 2);
    const previousAllocated = order.allocatedQuantity;
    const allocationChange = quantityRounded - previousAllocated;

    if (quantityRounded > order.requestedQuantity) {
      errors.push(`Allocated quantity cannot exceed requested quantity (${order.requestedQuantity.toFixed(2)})`);
    }

    if (quantityRounded < 0) {
      errors.push('Allocated quantity cannot be negative');
    }

    if (allocationChange > 0 && allocationChange > remainingStock) {
      errors.push(
        `Insufficient stock. Available: ${remainingStock.toFixed(2)}, Requested change: ${allocationChange.toFixed(2)}`
      );
    }

    const newCustomerTotal = customerCurrentAllocated - previousAllocated + quantityRounded;
    if (allocationChange > 0 && newCustomerTotal > customerCredit) {
      const availableCredit = customerCredit - (customerCurrentAllocated - previousAllocated);
      errors.push(
        `Credit limit exceeded. Available credit: ${availableCredit.toFixed(2)}, Requested change: ${allocationChange.toFixed(2)}`
      );
    }

    if (allocationChange > 0 && order.warehouseId !== 'WH-000' && order.supplierId !== 'SP-000') {
      const matchingSource = stockSources.find(
        (s) => s.warehouseId === order.warehouseId && s.supplierId === order.supplierId
      );
      if (!matchingSource || matchingSource.remainingStock < allocationChange) {
        errors.push(
          `No matching stock source available. Required: ${order.warehouseId}/${order.supplierId}`
        );
      }
    }

    setValidationErrors(errors);
    return errors.length === 0;
  };

  const handleQuantityChange = (value: number | null) => {
    const qty = value ?? 0;
    setAllocatedQty(qty);
    validateAllocation(qty);
  };

  const handleSave = () => {
    form.validateFields().then(() => {
      if (order && validateAllocation(allocatedQty)) {
        const roundedQty = bankerRound(allocatedQty, 2);
        onSave(order.subOrderId, roundedQty);
        onClose();
      }
    });
  };

  if (!order) {
    return null;
  }

  const remainingNeeded = order.requestedQuantity - allocatedQty;
  const allocationChange = allocatedQty - order.allocatedQuantity;
  const availableCredit = customerCredit - customerCurrentAllocated;

  return (
    <Drawer
      title="Manual Allocation"
      placement="right"
      onClose={onClose}
      open={open}
      width={500}
      extra={
        <Space>
          <Button onClick={onClose}>Cancel</Button>
          <Button
            type="primary"
            onClick={handleSave}
            disabled={validationErrors.length > 0 || allocationChange === 0}
          >
            Save
          </Button>
        </Space>
      }
    >
      <Form form={form} layout="vertical">
        <Space direction="vertical" size="large" className="w-full">
          <div>
            <Title level={5}>Order Information</Title>
            <Space direction="vertical" size="small">
              <Text><strong>Order ID:</strong> {order.orderId}</Text>
              <Text><strong>Sub Order ID:</strong> {order.subOrderId}</Text>
              <Text><strong>Item ID:</strong> {order.itemId}</Text>
              <Text><strong>Customer ID:</strong> {order.customerId}</Text>
              <Text>
                <strong>Warehouse ID:</strong>{' '}
                {order.warehouseId === 'WH-000' ? (
                  <Tag color="purple">WH-000 (Universal)</Tag>
                ) : (
                  order.warehouseId
                )}
              </Text>
              <Text>
                <strong>Supplier ID:</strong>{' '}
                {order.supplierId === 'SP-000' ? (
                  <Tag color="purple">SP-000 (Universal)</Tag>
                ) : (
                  order.supplierId
                )}
              </Text>
              <Text>
                <strong>Order Type:</strong>{' '}
                <Tag color={
                  order.orderType.toUpperCase() === 'EMERGENCY' ? 'red' : 
                  order.orderType.toUpperCase() === 'CLAIM' ? 'orange' : 
                  order.orderType.toUpperCase() === 'OVERDUE' ? 'volcano' : 
                  'blue'
                }>
                  {order.orderType}
                </Tag>
              </Text>
              {order.remark && <Text><strong>Remark:</strong> {order.remark}</Text>}
              <Text><strong>Created:</strong> {order.createdAt.toLocaleString()}</Text>
            </Space>
          </div>

          <div>
            <Title level={5}>Quantity Information</Title>
            <Space direction="vertical" size="small" className="w-full">
              <Text><strong>Requested Quantity:</strong> {order.requestedQuantity.toFixed(2)}</Text>
              <Text><strong>Current Allocated:</strong> {order.allocatedQuantity.toFixed(2)}</Text>
              <Text>
                <strong>Remaining Needed:</strong>{' '}
                <span style={{ color: remainingNeeded > 0 ? '#cf1322' : '#3f8600' }}>
                  {remainingNeeded.toFixed(2)}
                </span>
              </Text>
            </Space>
          </div>

          <Form.Item
            label="Allocated Quantity"
            name="allocatedQuantity"
            rules={[
              { required: true, message: 'Please enter allocated quantity' },
              {
                validator: (_, value) => {
                  if (value === null || value === undefined) {
                    return Promise.reject('Please enter allocated quantity');
                  }
                  if (value < 0) {
                    return Promise.reject('Quantity cannot be negative');
                  }
                  if (value > order.requestedQuantity) {
                    return Promise.reject(
                      `Cannot exceed requested quantity (${order.requestedQuantity.toFixed(2)})`
                    );
                  }
                  return Promise.resolve();
                },
              },
            ]}
          >
            <InputNumber
              min={0}
              max={order.requestedQuantity}
              step={0.01}
              precision={2}
              className="w-full"
              onChange={handleQuantityChange}
              onBlur={() => {
                const rounded = bankerRound(allocatedQty, 2);
                setAllocatedQty(rounded);
                form.setFieldsValue({ allocatedQuantity: rounded });
                validateAllocation(rounded);
              }}
            />
          </Form.Item>

          <div>
            <Title level={5}>Constraints</Title>
            <Space direction="vertical" size="small" className="w-full">
              <Text>
                <strong>Price Per Unit:</strong> {order.pricePerUnit.toFixed(2)}
              </Text>
              <Text>
                <strong>Available Stock:</strong>{' '}
                <span style={{ color: remainingStock < allocationChange ? '#cf1322' : '#3f8600' }}>
                  {remainingStock.toFixed(2)}
                </span>
              </Text>
              <Text>
                <strong>Available Credit:</strong>{' '}
                <span style={{ color: availableCredit < allocationChange ? '#cf1322' : '#3f8600' }}>
                  {availableCredit.toFixed(2)}
                </span>
              </Text>
              <Text>
                <strong>Allocation Change (Qty):</strong>{' '}
                <span style={{ color: allocationChange >= 0 ? '#1890ff' : '#cf1322' }}>
                  {allocationChange >= 0 ? '+' : ''}
                  {allocationChange.toFixed(2)}
                </span>
              </Text>
              <Text>
                <strong>Allocation Change (Amount):</strong>{' '}
                <span style={{ color: allocationChange >= 0 ? '#1890ff' : '#cf1322' }}>
                  {allocationChange >= 0 ? '+' : ''}
                  {(allocationChange * order.pricePerUnit).toFixed(2)}
                </span>
              </Text>
            </Space>
          </div>

          {validationErrors.length > 0 && (
            <Alert
              message="Validation Errors"
              description={
                <ul style={{ margin: 0, paddingLeft: 20 }}>
                  {validationErrors.map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              }
              type="error"
              showIcon
            />
          )}
        </Space>
      </Form>
    </Drawer>
  );
};

