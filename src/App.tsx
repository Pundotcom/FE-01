import React from 'react';
import { ConfigProvider } from 'antd';
import { AllocationPage } from './pages';
import { generateExampleOrders, generateMockStockSources, generateMockCustomerCredits } from './data/mockData';

const App: React.FC = () => {
  const orders = React.useMemo(() => generateExampleOrders(), []);
  const stockSources = React.useMemo(() => generateMockStockSources(), []);
  const customerCredits = React.useMemo(() => generateMockCustomerCredits(10), []);

  return (
    <ConfigProvider
      theme={{
        token: {
          colorPrimary: '#1890ff',
        },
      }}
    >
      <AllocationPage
        orders={orders}
        stockSources={stockSources}
        customerCredits={customerCredits}
      />
    </ConfigProvider>
  );
};

export default App;

