import React from 'react';
import { Switch } from 'antd';

interface Tab {
  key: string;
  label: string;
  count: number;
}

interface ProductTabsProps {
  activeTab: string;
  onTabChange: (key: string) => void;
  tabs: Tab[];
}

const ProductTabs: React.FC<ProductTabsProps> = ({
  activeTab,
  onTabChange,
  tabs,
}) => {
  return (
    <div className="flex items-center justify-between mb-4">
      <div className="filter-tabs">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            className={`filter-tab ${activeTab === tab.key ? 'active' : ''}`}
            onClick={() => onTabChange(tab.key)}
          >
            {tab.label} ({tab.count})
          </button>
        ))}
      </div>

      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Include VAT pricing</span>
          <Switch defaultChecked size="small" />
          <span className="text-xs text-muted-foreground">Show VAT breakdown</span>
        </div>
      </div>
    </div>
  );
};

export default ProductTabs;
