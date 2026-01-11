import React from 'react';
import { Button } from 'antd';
import { ArrowLeftOutlined } from '@ant-design/icons';
import { PriceTable } from '../components';

interface PriceTablePageProps {
  onBack: () => void;
}

export const PriceTablePage: React.FC<PriceTablePageProps> = ({ onBack }) => {
  return (
    <div className="p-6">
      <div className="mb-4 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">Price Table</h1>
          <p className="text-gray-500 mt-1">แสดงราคาตาม Item ID, Supplier ID และ Price Tier</p>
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
      <PriceTable />
    </div>
  );
};

