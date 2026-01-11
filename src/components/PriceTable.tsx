import React, { useMemo } from 'react';
import { Card, Table, Tag } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { generatePriceConfigs } from '../data/mockData';
import { calculatePricePerUnit } from '../utils/pricing';

interface PriceTableRow {
  key: string;
  itemId: string;
  supplierId: string;
  basePrice: number;
  emergencyPrice: number;
  emergencyPercent: string;
  claimPrice: number;
  claimPercent: string;
  overduePrice: number;
  overduePercent: string;
  dailyPrice: number;
  dailyPercent: string;
}

export const PriceTable: React.FC = () => {
  const priceConfigs = useMemo(() => generatePriceConfigs(), []);

  const priceData: PriceTableRow[] = useMemo(() => {
    const rows: PriceTableRow[] = [];
    const seen = new Set<string>();

    priceConfigs.forEach(config => {
      const key = `${config.itemId}-${config.supplierId}`;
      if (seen.has(key)) return;
      seen.add(key);

      const emergencyPrice = calculatePricePerUnit(config.itemId, config.supplierId, 'EMERGENCY', priceConfigs);
      const claimPrice = calculatePricePerUnit(config.itemId, config.supplierId, 'CLAIM', priceConfigs);
      const overduePrice = calculatePricePerUnit(config.itemId, config.supplierId, 'OVERDUE', priceConfigs);
      const dailyPrice = calculatePricePerUnit(config.itemId, config.supplierId, 'DAILY', priceConfigs);

      rows.push({
        key,
        itemId: config.itemId,
        supplierId: config.supplierId,
        basePrice: config.basePrice,
        emergencyPrice,
        emergencyPercent: config.priceTiers.EMERGENCY?.percentage || '125%',
        claimPrice,
        claimPercent: config.priceTiers.CLAIM?.percentage || '0%',
        overduePrice,
        overduePercent: config.priceTiers.OVERDUE?.percentage || '100%',
        dailyPrice,
        dailyPercent: config.priceTiers.DAILY?.percentage || '100%',
      });
    });

    return rows.sort((a, b) => {
      if (a.itemId !== b.itemId) {
        return a.itemId.localeCompare(b.itemId);
      }
      return a.supplierId.localeCompare(b.supplierId);
    });
  }, [priceConfigs]);

  const columns: ColumnsType<PriceTableRow> = [
    {
      title: 'Item ID',
      dataIndex: 'itemId',
      key: 'itemId',
      width: 120,
      fixed: 'left',
    },
    {
      title: 'Supplier ID',
      dataIndex: 'supplierId',
      key: 'supplierId',
      width: 120,
    },
    {
      title: 'Base Price',
      dataIndex: 'basePrice',
      key: 'basePrice',
      width: 120,
      align: 'right',
      render: (value: number) => value.toFixed(2),
    },
    {
      title: 'EMERGENCY',
      key: 'emergency',
      width: 150,
      align: 'right',
      children: [
        {
          title: 'Price',
          dataIndex: 'emergencyPrice',
          key: 'emergencyPrice',
          width: 100,
          align: 'right',
          render: (value: number) => value.toFixed(2),
        },
        {
          title: '%',
          dataIndex: 'emergencyPercent',
          key: 'emergencyPercent',
          width: 50,
          align: 'center',
          render: (value: string) => (
            <Tag color="red">{value}</Tag>
          ),
        },
      ],
    },
    {
      title: 'CLAIM',
      key: 'claim',
      width: 150,
      align: 'right',
      children: [
        {
          title: 'Price',
          dataIndex: 'claimPrice',
          key: 'claimPrice',
          width: 100,
          align: 'right',
          render: (value: number) => (
            <span style={{ color: value === 0 ? '#cf1322' : 'inherit', fontWeight: value === 0 ? 'bold' : 'normal' }}>
              {value.toFixed(2)}
            </span>
          ),
        },
        {
          title: '%',
          dataIndex: 'claimPercent',
          key: 'claimPercent',
          width: 50,
          align: 'center',
          render: (value: string) => (
            <Tag color="orange">{value}</Tag>
          ),
        },
      ],
    },
    {
      title: 'OVERDUE',
      key: 'overdue',
      width: 150,
      align: 'right',
      children: [
        {
          title: 'Price',
          dataIndex: 'overduePrice',
          key: 'overduePrice',
          width: 100,
          align: 'right',
          render: (value: number) => value.toFixed(2),
        },
        {
          title: '%',
          dataIndex: 'overduePercent',
          key: 'overduePercent',
          width: 50,
          align: 'center',
          render: (value: string) => (
            <Tag color="blue">{value}</Tag>
          ),
        },
      ],
    },
    {
      title: 'DAILY',
      key: 'daily',
      width: 150,
      align: 'right',
      children: [
        {
          title: 'Price',
          dataIndex: 'dailyPrice',
          key: 'dailyPrice',
          width: 100,
          align: 'right',
          render: (value: number) => value.toFixed(2),
        },
        {
          title: '%',
          dataIndex: 'dailyPercent',
          key: 'dailyPercent',
          width: 50,
          align: 'center',
          render: (value: string) => (
            <Tag color="green">{value}</Tag>
          ),
        },
      ],
    },
  ];

  return (
    <Card title="Price Table" className="mb-4">
      <Table
        columns={columns}
        dataSource={priceData}
        pagination={false}
        scroll={{ x: 1000 }}
        size="small"
        bordered
      />
    </Card>
  );
};

