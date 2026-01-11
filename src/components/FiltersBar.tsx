import { type FC } from 'react';
import { Input, Select, Space } from 'antd';
import { OrderType } from '../types';

const { Search } = Input;
const { Option } = Select;

interface FiltersBarProps {
  searchText: string;
  orderTypeFilter: OrderType | 'All';
  onSearchChange: (value: string) => void;
  onOrderTypeFilterChange: (value: OrderType | 'All') => void;
}

export const FiltersBar: FC<FiltersBarProps> = ({
  searchText,
  orderTypeFilter,
  onSearchChange,
  onOrderTypeFilterChange,
}) => {
  return (
    <div className="mb-4">
      <Space direction="horizontal" size="middle" className="w-full">
        <Search
          placeholder="Search by Order ID, Sub Order ID, Item ID, Customer ID, Warehouse ID, or Supplier ID"
          allowClear
          value={searchText}
          onChange={(e) => onSearchChange(e.target.value)}
          onSearch={onSearchChange}
          className="flex-1"
          style={{ maxWidth: '500px' }}
        />
        <Select
          value={orderTypeFilter}
          onChange={onOrderTypeFilterChange}
          style={{ width: 200 }}
        >
          <Option value="All">All Types</Option>
          <Option value="EMERGENCY">Emergency</Option>
          <Option value="CLAIM">Claim</Option>
          <Option value="OVERDUE">Overdue</Option>
          <Option value="DAILY">Daily</Option>
        </Select>
      </Space>
    </div>
  );
};

