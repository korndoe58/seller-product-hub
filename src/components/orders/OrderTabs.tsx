import React from 'react';
import { Tabs } from 'antd';
import { OrderStatus } from '@/types/order';

interface OrderTabsProps {
  activeTab: 'all' | OrderStatus;
  onTabChange: (tab: 'all' | OrderStatus) => void;
  tabCounts: Record<string, number>;
  loading?: boolean;
}

const OrderTabs: React.FC<OrderTabsProps> = ({
  activeTab,
  onTabChange,
  tabCounts,
  loading = false,
}) => {
  const tabItems = [
    {
      key: 'all',
      label: (
        <span>
          All Orders
          {!loading && <span className="ml-2 text-muted-foreground">({tabCounts.all || 0})</span>}
        </span>
      ),
    },
    {
      key: OrderStatus.DRAFT,
      label: (
        <span>
          New
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.DRAFT] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.PENDING,
      label: (
        <span>
          Pending
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.PENDING] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.CONFIRMED,
      label: (
        <span>
          Confirmed
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.CONFIRMED] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.SHIPPED,
      label: (
        <span>
          Shipped
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.SHIPPED] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.DELIVERED,
      label: (
        <span>
          Delivered
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.DELIVERED] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.CANCELLED,
      label: (
        <span>
          Cancelled
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.CANCELLED] || 0})
            </span>
          )}
        </span>
      ),
    },
    {
      key: OrderStatus.REFUNDED,
      label: (
        <span>
          Refunded
          {!loading && (
            <span className="ml-2 text-muted-foreground">
              ({tabCounts[OrderStatus.REFUNDED] || 0})
            </span>
          )}
        </span>
      ),
    },
  ];

  return (
    <Tabs
      activeKey={activeTab}
      onChange={(key) => onTabChange(key as 'all' | OrderStatus)}
      items={tabItems}
      className="mb-6"
    />
  );
};

export default OrderTabs;
