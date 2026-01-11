# Salmon Stock Allocation Interface

A React + TypeScript frontend application for distributing limited salmon stock to customer orders.

## Features

- **Auto-Assignment**: Automatically allocates stock based on priority (Emergency > Claim > Overdue > Daily) and FIFO ordering
- **Manual Allocation**: Edit individual orders with real-time validation
- **Constraints Enforcement**: 
  - Stock limits
  - Customer credit limits
  - Banker's rounding (round half to even)
- **Efficient Table Rendering**: Handles 5,000+ orders with pagination and virtual scrolling
- **Search & Filter**: Filter orders by type and search by Order ID or Customer ID

## Tech Stack

- React 18
- TypeScript
- Ant Design (antd) 5
- Tailwind CSS
- Vite

## Installation

```bash
npm install
```

## Development

```bash
npm run dev
```

## Build

```bash
npm run build
```

## Project Structure

```
src/
├── components/          # React components
│   ├── AllocationPage.tsx
│   ├── SummaryPanel.tsx
│   ├── FiltersBar.tsx
│   ├── OrdersTable.tsx
│   └── OrderAllocationDrawer.tsx
├── types/              # TypeScript type definitions
│   └── index.ts
├── utils/              # Utility functions
│   ├── rounding.ts     # Banker's rounding implementation
│   └── autoAssign.ts   # Auto-assignment logic
├── data/               # Mock data generators
│   └── mockData.ts
├── App.tsx
├── main.tsx
└── index.css
```

## Allocation Logic

### Priority Order
1. Emergency
2. Claim
3. Overdue
4. Daily

Within the same type, orders are processed in FIFO order (oldest first).

### Special Cases
- Orders with Warehouse ID = "WH-000" or Supplier ID = "SP-000" can allocate from any source
- Universal sources prioritize highest remaining stock

### Constraints
- Total allocated quantity cannot exceed remaining stock
- Customer allocation cannot exceed available credit
- All quantities use banker's rounding (2 decimal places)

