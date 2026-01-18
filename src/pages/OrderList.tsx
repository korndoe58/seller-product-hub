import React, { useState, useEffect, useCallback } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import OrderFilters from '@/components/orders/OrderFilters';
import OrderTabs from '@/components/orders/OrderTabs';
import OrderTable from '@/components/orders/OrderTable';
import { getOrders, OrderFilters as OrderFiltersType } from '@/services/orderService';
import { exportOrdersToCSV, exportOrdersToCSVPivot, downloadCSV } from '@/services/orderExport';
import { OrderStatus } from '@/types/order';
import { useBranch } from '@/contexts/BranchContext';
import { Card, Button, Spin, Alert, message } from 'antd';
import { Download, FileSpreadsheet, RotateCw, Package } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

// Mock userId - in real app, get from auth context
const MOCK_USER_ID = 'user_123';

const OrderList: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { selectedBranch } = useBranch();
  const [activeMenu, setActiveMenu] = useState('orders');
  const [activeTab, setActiveTab] = useState<'all' | OrderStatus>(
    (location.state as any)?.activeTab || 'all'
  );
  const [filters, setFilters] = useState<OrderFiltersType>({});
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [sortBy, setSortBy] = useState<'createdAt' | 'totalIncVat' | 'status'>('createdAt');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [showVatInclusive, setShowVatInclusive] = useState(true);

  // Default date range: last 30 days
  useEffect(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    // Set default values if not already set
    // paymentMethod and status are intentionally left undefined to show "All" as default
    setFilters((prev) => ({
      ...prev,
      dateFrom: prev.dateFrom || thirtyDaysAgo,
      dateTo: prev.dateTo || today,
    }));
  }, []); // Empty dependency array - only run once on mount

  // Handle navigation state to set active tab (e.g., from shipment creation)
  useEffect(() => {
    if (location.state && (location.state as any).activeTab) {
      const tabFromState = (location.state as any).activeTab;
      if (tabFromState !== activeTab) {
        setActiveTab(tabFromState);
        setPage(1); // Reset to first page when switching tabs
      }
      // Clear the state after using it
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  // Set default branch filter when selectedBranch is available
  useEffect(() => {
    if (selectedBranch && !filters.branchId) {
      setFilters((prev) => ({
        ...prev,
        branchId: selectedBranch.id,
      }));
    }
  }, [selectedBranch]);

  const {
    data,
    isLoading,
    error,
    refetch,
    isFetching,
  } = useQuery({
    queryKey: ['orders', activeTab, filters, page, pageSize, sortBy, sortOrder],
    queryFn: () =>
      getOrders({
        userId: MOCK_USER_ID,
        tab: activeTab,
        filters,
        page,
        pageSize,
        sortBy,
        sortOrder,
      }),
    staleTime: 30000, // 30 seconds
  });

  const handleSearch = useCallback(() => {
    setPage(1); // Reset to first page on new search
    refetch();
  }, [refetch]);

  const handleResetFilters = useCallback(() => {
    const today = new Date();
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(today.getDate() - 30);
    
    setFilters({
      dateFrom: thirtyDaysAgo,
      dateTo: today,
      branchId: selectedBranch?.id, // Reset to selected branch from nav bar
      // paymentMethod and status are intentionally undefined to show "All"
      // productName, productSku, productId are cleared
    });
    setPage(1);
    // Note: activeTab is NOT reset - user stays on current tab
  }, [selectedBranch]);

  const handleTabChange = useCallback((tab: 'all' | OrderStatus) => {
    setActiveTab(tab);
    setPage(1); // Reset to first page on tab change
  }, []);

  const handleExport = useCallback(() => {
    if (!data?.orders.length) {
      message.warning('No orders to export');
      return;
    }

    try {
      const csvContent = exportOrdersToCSV(data.orders);
      const filename = `orders_${new Date().toISOString().split('T')[0]}.csv`;
      downloadCSV(csvContent, filename);
      message.success('Export completed successfully');
    } catch (error) {
      console.error('Export failed:', error);
      message.error('Failed to export orders');
    }
  }, [data]);

  const handleExportPivot = useCallback(() => {
    if (!data?.orders.length) {
      message.warning('No orders to export');
      return;
    }

    try {
      const csvContent = exportOrdersToCSVPivot(data.orders);
      const filename = `orders_pivot_${new Date().toISOString().split('T')[0]}.csv`;
      downloadCSV(csvContent, filename);
      message.success('Export Pivot completed successfully');
    } catch (error) {
      console.error('Export Pivot failed:', error);
      message.error('Failed to export orders pivot');
    }
  }, [data]);

  const handleRetry = useCallback(() => {
    refetch();
  }, [refetch]);

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeKey={activeMenu} onSelect={setActiveMenu} />

      <div className="ml-64">
        <Header />

        <main className="p-6">
          {/* Page Header */}
          <div className="flex items-start justify-between mb-6">
            <div>
              <h1 className="text-2xl font-bold text-foreground">Order Management</h1>
              <p className="text-muted-foreground mt-1">
                Manage and track all orders across your branches
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Button
                icon={<Download size={16} />}
                onClick={handleExport}
                disabled={isLoading || !data?.orders.length}
              >
                Export
              </Button>
              <Button
                icon={<FileSpreadsheet size={16} />}
                onClick={handleExportPivot}
                disabled={isLoading || !data?.orders.length}
              >
                Export Pivot
              </Button>
            </div>
          </div>

          {/* Filters */}
          <Card className="mb-6">
            <OrderFilters
              filters={filters}
              onFiltersChange={setFilters}
              onSearch={handleSearch}
              onReset={handleResetFilters}
              showVatInclusive={showVatInclusive}
              onVatToggle={setShowVatInclusive}
              loading={isFetching}
            />
          </Card>

          {/* Error State */}
          {error && (
            <Alert
              message="Error loading orders"
              description="Failed to fetch orders. Please try again."
              type="error"
              showIcon
              action={
                <Button size="small" icon={<RotateCw size={14} />} onClick={handleRetry}>
                  Retry
                </Button>
              }
              className="mb-6"
            />
          )}

          {/* Tabs and Bulk Order Button */}
          {data && (
            <div className="flex items-center justify-between mb-4">
              <OrderTabs
                activeTab={activeTab}
                onTabChange={handleTabChange}
                tabCounts={data.tabCounts}
                loading={isFetching}
              />
              {activeTab === OrderStatus.CONFIRMED && (
                <Button
                  type="primary"
                  icon={<Package size={16} />}
                  onClick={() => navigate('/bulk-order')}
                  size="large"
                >
                  Bulk Order
                </Button>
              )}
            </div>
          )}

          {/* Loading State */}
          {(isLoading || (isFetching && !data)) && (
            <div className="flex justify-center items-center py-12">
              <Spin size="large" />
            </div>
          )}

          {/* Order Table */}
          {data && data.orders && data.orders.length > 0 && (
            <OrderTable
              orders={data.orders}
              loading={isFetching}
              showVatInclusive={showVatInclusive}
              activeTab={activeTab}
              productFilter={
                filters.productId || filters.productSku || filters.productName
                  ? {
                      productId: filters.productId,
                      productSku: filters.productSku,
                      productName: filters.productName,
                    }
                  : undefined
              }
              pagination={{
                current: page,
                pageSize,
                total: data.total,
                onChange: (newPage, newPageSize) => {
                  setPage(newPage);
                  setPageSize(newPageSize);
                },
              }}
              onSort={(newSortBy, newSortOrder) => {
                setSortBy(newSortBy);
                setSortOrder(newSortOrder);
              }}
              onRefresh={refetch}
            />
          )}

          {/* Empty State */}
          {data && (!data.orders || data.orders.length === 0) && !isLoading && !isFetching && (
            <Card>
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No orders found matching your criteria
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Try adjusting your filters or date range
                </p>
                <Button type="primary" onClick={handleResetFilters} className="mt-4">
                  Reset Filters
                </Button>
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default OrderList;
