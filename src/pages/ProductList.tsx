import React, { useState, useMemo } from 'react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import ProductFilters from '@/components/products/ProductFilters';
import ProductTable from '@/components/products/ProductTable';
import ProductTabs from '@/components/products/ProductTabs';
import ProductActions from '@/components/products/ProductActions';
import { useProducts } from '@/contexts/ProductContext';
import { FilterState } from '@/types/product';

const initialFilters: FilterState = {
  search: '',
  category: '',
  productType: '',
  status: '',
};

const ProductList: React.FC = () => {
  const { products } = useProducts();
  const [activeMenu, setActiveMenu] = useState('product-list');
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState<FilterState>(initialFilters);

  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      // Tab filter
      if (activeTab === 'active' && product.status !== 'active') return false;
      if (activeTab === 'inactive' && product.status !== 'inactive') return false;
      if (activeTab === 'pending' && product.status !== 'pending') return false;

      // Search filter
      if (filters.search) {
        const searchLower = filters.search.toLowerCase();
        if (
          !product.name.toLowerCase().includes(searchLower) &&
          !product.barcode.includes(filters.search) &&
          !product.brand.toLowerCase().includes(searchLower)
        ) {
          return false;
        }
      }

      // Category filter
      if (filters.category && !product.category.toLowerCase().includes(filters.category)) {
        return false;
      }

      // Product type filter
      if (filters.productType) {
        const typeMap: Record<string, string> = {
          ready: 'Ready to Ship',
          preorder: 'Pre-order',
          madetoorder: 'Made to Order',
        };
        if (product.productType !== typeMap[filters.productType]) {
          return false;
        }
      }

      return true;
    });
  }, [products, activeTab, filters]);

  const tabs = useMemo(() => {
    const all = products.length;
    const active = products.filter((p) => p.status === 'active').length;
    const inactive = products.filter((p) => p.status === 'inactive').length;
    const pending = products.filter((p) => p.status === 'pending').length;
    const preorder = products.filter((p) => p.productType === 'Pre-order').length;

    return [
      { key: 'all', label: 'All', count: all },
      { key: 'active', label: 'Active', count: active },
      { key: 'inactive', label: 'Inactive', count: inactive },
      { key: 'pending', label: 'Pending', count: pending },
      { key: 'preorder', label: 'Pre-order', count: preorder },
    ];
  }, [products]);

  const resetFilters = () => {
    setFilters(initialFilters);
    setActiveTab('all');
  };

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeKey={activeMenu} onSelect={setActiveMenu} />
      
      <div className="ml-64">
        <Header />
        
        <main className="p-6">
          {/* Page Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Store Products</h1>
              <p className="text-muted-foreground mt-1">
                Manage your store's product inventory
              </p>
            </div>
            <ProductActions />
          </div>

          {/* Filters */}
          <ProductFilters
            filters={filters}
            onFiltersChange={setFilters}
            onReset={resetFilters}
          />

          {/* Tabs */}
          <ProductTabs
            activeTab={activeTab}
            onTabChange={setActiveTab}
            tabs={tabs}
          />

          {/* Product Table */}
          <ProductTable products={filteredProducts} />
        </main>
      </div>
    </div>
  );
};

export default ProductList;
