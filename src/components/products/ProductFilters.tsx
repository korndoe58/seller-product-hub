import React from 'react';
import { Input, Select, Button, Switch } from 'antd';
import { Search, Grid3X3, RotateCcw } from 'lucide-react';
import { categories, productTypes } from '@/data/mockProducts';
import { FilterState } from '@/types/product';

interface ProductFiltersProps {
  filters: FilterState;
  onFiltersChange: (filters: FilterState) => void;
  onReset: () => void;
}

const ProductFilters: React.FC<ProductFiltersProps> = ({
  filters,
  onFiltersChange,
  onReset,
}) => {
  const handleChange = (key: keyof FilterState, value: string) => {
    onFiltersChange({ ...filters, [key]: value });
  };

  return (
    <div className="bg-card rounded-xl p-5 mb-6 border border-border">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-4">
        {/* Search Type */}
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">
            Search Type
          </label>
          <Select
            className="w-full"
            defaultValue="product"
            options={[
              { value: 'product', label: 'Product Name' },
              { value: 'barcode', label: 'Barcode' },
              { value: 'brand', label: 'Brand' },
            ]}
          />
        </div>

        {/* Search Input */}
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">
            Search
          </label>
          <Input
            placeholder="Search by barcode, brand, or product name..."
            prefix={<Search size={16} className="text-muted-foreground" />}
            value={filters.search}
            onChange={(e) => handleChange('search', e.target.value)}
            allowClear
          />
        </div>

        {/* Product Type */}
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">
            Product Type
          </label>
          <Select
            className="w-full"
            value={filters.productType}
            onChange={(value) => handleChange('productType', value)}
            options={productTypes}
            placeholder="All Types"
          />
        </div>

        {/* Category */}
        <div>
          <label className="text-sm text-muted-foreground mb-1.5 block">
            Category
          </label>
          <div className="flex gap-2">
            <Select
              className="flex-1"
              value={filters.category}
              onChange={(value) => handleChange('category', value)}
              options={categories.map((c) => ({ value: c.value, label: c.label }))}
              placeholder="All Categories"
            />
            <Button icon={<Grid3X3 size={16} />} />
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-3">
        <Button icon={<RotateCcw size={14} />} onClick={onReset}>
          Reset
        </Button>
        <Button type="primary" icon={<Search size={14} />}>
          Search
        </Button>
      </div>
    </div>
  );
};

export default ProductFilters;
