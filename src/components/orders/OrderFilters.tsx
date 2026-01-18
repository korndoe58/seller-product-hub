import React, { useState, useEffect } from 'react';
import { Input, Select, DatePicker, Button, Switch, Space } from 'antd';
import { Search, X, Calendar } from 'lucide-react';
import { OrderFilters as OrderFiltersType } from '@/services/orderService';
import { OrderStatus, PaymentMethod } from '@/types/order';
import { useBranch } from '@/contexts/BranchContext';
import dayjs, { Dayjs } from 'dayjs';

const { RangePicker } = DatePicker;

interface OrderFiltersProps {
  filters: OrderFiltersType;
  onFiltersChange: (filters: OrderFiltersType) => void;
  onSearch: () => void;
  onReset: () => void;
  showVatInclusive: boolean;
  onVatToggle: (value: boolean) => void;
  loading?: boolean;
}

const OrderFilters: React.FC<OrderFiltersProps> = ({
  filters,
  onFiltersChange,
  onSearch,
  onReset,
  showVatInclusive,
  onVatToggle,
  loading = false,
}) => {
  const { selectedBranch, branches } = useBranch();
  const [localFilters, setLocalFilters] = useState<OrderFiltersType>(filters);
  const [branchOptions, setBranchOptions] = useState<Array<{ label: string; value: string }>>([]);
  const [productSearchText, setProductSearchText] = useState(filters.productName || filters.productSku || '');

  // Update branch options when branches are loaded
  useEffect(() => {
    const options = [
      { label: 'All Branches', value: '' },
      ...branches.map((branch) => ({
        label: `${branch.branchName} (${branch.merchant.organization.name})`,
        value: branch.id,
      })),
    ];
    setBranchOptions(options);
  }, [branches]);

  useEffect(() => {
    setLocalFilters(filters);
    // Sync product search text with filters
    setProductSearchText(filters.productName || filters.productSku || '');
  }, [filters]);

  const handleFilterChange = (key: keyof OrderFiltersType, value: any) => {
    const newFilters = { ...localFilters, [key]: value };
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
  };

  // Handle search button click - apply product filter
  const handleSearchClick = () => {
    const newFilters = { ...localFilters };
    
    // Apply product search text to filter
    if (productSearchText.trim()) {
      // Try to match by SKU first, then by name
      const searchTerm = productSearchText.trim();
      // Check if it looks like a SKU (alphanumeric with dashes/underscores)
      if (/^[A-Z0-9_-]+$/i.test(searchTerm)) {
        newFilters.productSku = searchTerm;
        newFilters.productName = undefined;
        newFilters.productId = undefined;
      } else {
        newFilters.productName = searchTerm;
        newFilters.productSku = undefined;
        newFilters.productId = undefined;
      }
    } else {
      // Clear product filters if search text is empty
      delete newFilters.productId;
      delete newFilters.productSku;
      delete newFilters.productName;
    }
    
    setLocalFilters(newFilters);
    onFiltersChange(newFilters);
    onSearch();
  };

  const handleDateRangeChange = (dates: [Dayjs | null, Dayjs | null] | null) => {
    if (dates && dates[0] && dates[1]) {
      handleFilterChange('dateFrom', dates[0].toDate());
      handleFilterChange('dateTo', dates[1].toDate());
    } else {
      const newFilters = { ...localFilters };
      delete newFilters.dateFrom;
      delete newFilters.dateTo;
      setLocalFilters(newFilters);
      onFiltersChange(newFilters);
    }
  };

  const statusOptions = [
    { label: 'All Statuses', value: '' },
    { label: 'New', value: OrderStatus.DRAFT },
    { label: 'Pending', value: OrderStatus.PENDING },
    { label: 'Confirmed', value: OrderStatus.CONFIRMED },
    { label: 'Shipped', value: OrderStatus.SHIPPED },
    { label: 'Delivered', value: OrderStatus.DELIVERED },
    { label: 'Cancelled', value: OrderStatus.CANCELLED },
    { label: 'Refunded', value: OrderStatus.REFUNDED },
  ];

  const paymentMethodOptions = [
    { label: 'All Methods', value: '' },
    { label: 'Credit Line', value: PaymentMethod.CREDIT_LINE },
    { label: 'Bank Transfer', value: PaymentMethod.BANK_TRANSFER },
    { label: 'Credit Card', value: PaymentMethod.CREDIT_CARD },
    { label: 'Cash', value: PaymentMethod.CASH },
    { label: 'Other', value: PaymentMethod.OTHER },
  ];

  const dateRangeValue =
    localFilters.dateFrom && localFilters.dateTo
      ? [dayjs(localFilters.dateFrom), dayjs(localFilters.dateTo)]
      : null;

  return (
    <div className="space-y-4">
      {/* First Row: Date Range, QO Number, Buyer Name */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Date Range
          </label>
          <RangePicker
            className="w-full"
            value={dateRangeValue as any}
            onChange={handleDateRangeChange}
            format="DD/MM/YYYY"
            allowClear
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            QO Number
          </label>
          <Input
            placeholder="Search QO number..."
            value={localFilters.qoNumber || ''}
            onChange={(e) => handleFilterChange('qoNumber', e.target.value)}
            onPressEnter={onSearch}
            allowClear
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Buyer Name
          </label>
          <Input
            placeholder="Search buyer name..."
            value={localFilters.buyerName || ''}
            onChange={(e) => handleFilterChange('buyerName', e.target.value)}
            onPressEnter={onSearch}
            allowClear
          />
        </div>
      </div>

      {/* Second Row: Product Name, Branch, Payment Method, Status */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Product (Name/SKU)
          </label>
          <Input
            placeholder="Search product name or SKU..."
            value={productSearchText}
            onChange={(e) => setProductSearchText(e.target.value)}
            onPressEnter={handleSearchClick}
            allowClear
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Branch
          </label>
          <Select
            className="w-full"
            placeholder="Select branch"
            value={localFilters.branchId || ''}
            onChange={(value) => handleFilterChange('branchId', value || undefined)}
            allowClear
            showSearch
            filterOption={(input, option) =>
              (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
            }
            options={branchOptions}
            loading={branchOptions.length === 0}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Payment Method
          </label>
          <Select
            className="w-full"
            placeholder="Select payment method"
            value={localFilters.paymentMethod !== undefined ? localFilters.paymentMethod : ''}
            onChange={(value) => handleFilterChange('paymentMethod', value || undefined)}
            allowClear
            options={paymentMethodOptions}
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-foreground mb-2">
            Status
          </label>
          <Select
            className="w-full"
            placeholder="Select status"
            value={localFilters.status !== undefined ? localFilters.status : ''}
            onChange={(value) => handleFilterChange('status', value || undefined)}
            allowClear
            options={statusOptions}
          />
        </div>
      </div>

      {/* Third Row: VAT Toggle and Action Buttons */}
      <div className="flex items-center justify-between pt-2 border-t border-border">
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Show VAT:</span>
          <Switch
            checked={showVatInclusive}
            onChange={onVatToggle}
            checkedChildren="Inc VAT"
            unCheckedChildren="Ex VAT"
          />
        </div>

        <Space>
          <Button onClick={onReset} icon={<X size={16} />}>
            Reset
          </Button>
          <Button
            type="primary"
            icon={<Search size={16} />}
            onClick={handleSearchClick}
            loading={loading}
          >
            Search
          </Button>
        </Space>
      </div>
    </div>
  );
};

export default OrderFilters;
