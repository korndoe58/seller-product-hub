import React, { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Card, Table, Button, Input, Space, Tag, message, Image, Modal, Form, Select, InputNumber } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Search, Download, ArrowLeft, Package, X, Square } from 'lucide-react';
import { getOrders } from '@/services/orderService';
import { OrderStatus } from '@/types/order';
import { useBranch } from '@/contexts/BranchContext';
import { useNavigate } from 'react-router-dom';
import { updateOrderShipment } from '@/data/mockOrdersStore';
import { useQueryClient } from '@tanstack/react-query';
import { createShipment } from '@/data/shipmentStore';

const MOCK_USER_ID = 'user_123';

interface ShippingAddress {
  id: string;
  line1: string;
  subdistrict?: string;
  district?: string;
  province?: string;
  postcode?: string;
  phone?: string;
  buyerName: string;
  qoNumber: string;
}

interface BulkOrderItem {
  productName: string;
  productSku?: string;
  productImage?: string;
  qoNumbers: string[];
  orderIds: string[]; // Track which orders this product comes from
  totalQuantity: number;
  unit: string;
  shipmentNo?: string;
}

const BulkOrder: React.FC = () => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { selectedBranch } = useBranch();
  const [searchText, setSearchText] = useState('');
  const [activeMenu, setActiveMenu] = useState('orders');
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [createShipmentModalOpen, setCreateShipmentModalOpen] = useState(false);
  const [form] = Form.useForm();
  const [shipmentNumbers, setShipmentNumbers] = useState<Record<string, string>>({});
  const [shippedQuantities, setShippedQuantities] = useState<Record<string, number>>({}); // Track shipped quantities per product
  const [availableAddresses, setAvailableAddresses] = useState<ShippingAddress[]>([]);
  const [isSingleOrder, setIsSingleOrder] = useState(false);

  // Fetch CONFIRMED orders
  const { data, isLoading, isFetching } = useQuery({
    queryKey: ['bulkOrders', selectedBranch?.id],
    queryFn: async () => {
      const result = await getOrders({
        userId: MOCK_USER_ID,
        tab: 'all',
        filters: {
          status: OrderStatus.CONFIRMED,
          branchId: selectedBranch?.id,
        },
        page: 1,
        pageSize: 1000, // Get all confirmed orders
      });
      return result.orders;
    },
    enabled: !!selectedBranch,
  });

  // Aggregate order items by product
  const bulkOrderItems = useMemo(() => {
    if (!data || data.length === 0) return [];

    const itemMap = new Map<string, BulkOrderItem>();

    data.forEach((order) => {
      order.items.forEach((item) => {
        const key = item.productSku || item.productName;
        const existing = itemMap.get(key);

        // Generate mock product image URL based on product name/SKU
        const imageId = (item.productSku || item.productName)
          .toLowerCase()
          .replace(/[^a-z0-9]/g, '')
          .substring(0, 10);
        const productImage = `https://picsum.photos/seed/${imageId}/100/100`;

        if (existing) {
          // Add to existing item
          if (!existing.qoNumbers.includes(order.qoNumber)) {
            existing.qoNumbers.push(order.qoNumber);
          }
          if (!existing.orderIds.includes(order.id)) {
            existing.orderIds.push(order.id);
          }
          existing.totalQuantity += typeof item.quantity === 'string' 
            ? parseFloat(item.quantity) 
            : item.quantity;
        } else {
          // Create new item
          itemMap.set(key, {
            productName: item.productName,
            productSku: item.productSku || undefined,
            productImage: productImage,
            qoNumbers: [order.qoNumber],
            orderIds: [order.id],
            totalQuantity: typeof item.quantity === 'string' 
              ? parseFloat(item.quantity) 
              : item.quantity,
            unit: item.unit,
            shipmentNo: shipmentNumbers[key],
          });
        }
      });
    });

    // Adjust quantities based on shipped quantities
    const adjustedItems = Array.from(itemMap.values()).map((item) => {
      const key = item.productSku || item.productName;
      const shippedQty = shippedQuantities[key] || 0;
      return {
        ...item,
        totalQuantity: Math.max(0, item.totalQuantity - shippedQty),
      };
    });

    return adjustedItems.sort((a, b) => 
      a.productName.localeCompare(b.productName)
    );
  }, [data, shipmentNumbers, shippedQuantities]);

  // Filter by search text
  const filteredItems = useMemo(() => {
    if (!searchText.trim()) return bulkOrderItems;
    
    const searchLower = searchText.toLowerCase();
    return bulkOrderItems.filter((item) =>
      item.productName.toLowerCase().includes(searchLower) ||
      item.productSku?.toLowerCase().includes(searchLower) ||
      item.qoNumbers.some((qo) => qo.toLowerCase().includes(searchLower))
    );
  }, [bulkOrderItems, searchText]);

  const columns: ColumnsType<BulkOrderItem> = [
    {
      title: 'Product',
      key: 'product',
      dataIndex: 'productName',
      width: 350,
      render: (text, record) => (
        <div className="flex items-center gap-3">
          <Image
            src={record.productImage || 'https://via.placeholder.com/80?text=No+Image'}
            alt={text}
            width={80}
            height={80}
            className="object-cover rounded border"
            fallback="https://via.placeholder.com/80?text=No+Image"
            preview={{
              mask: 'Preview',
            }}
          />
          <div>
            <div className="font-medium">{text}</div>
            {record.productSku && (
              <div className="text-xs text-muted-foreground">SKU: {record.productSku}</div>
            )}
          </div>
        </div>
      ),
    },
    {
      title: 'QO',
      key: 'qoNumbers',
      dataIndex: 'qoNumbers',
      width: 200,
      render: (qoNumbers: string[]) => (
        <div className="flex flex-wrap gap-1">
          {qoNumbers.map((qo) => (
            <Tag key={qo} color="blue" className="text-xs">
              {qo}
            </Tag>
          ))}
        </div>
      ),
    },
    {
      title: 'Quantity',
      key: 'totalQuantity',
      dataIndex: 'totalQuantity',
      width: 150,
      align: 'right',
      render: (quantity, record) => (
        <div className="font-semibold">
          {quantity.toLocaleString()} {record.unit}
        </div>
      ),
      sorter: (a, b) => a.totalQuantity - b.totalQuantity,
    },
  ];

  const handleExport = () => {
    // TODO: Implement CSV export
    message.info('Export functionality coming soon');
  };

  const handleCreateShipment = () => {
    if (selectedRowKeys.length === 0) {
      message.warning('Please select at least one product');
      return;
    }

    // Get all selected items
    const selectedItems = filteredItems.filter((item) => {
      const key = item.productSku || item.productName;
      return selectedRowKeys.includes(key);
    });

    // Collect all unique order IDs from selected products
    const allOrderIds = new Set<string>();
    selectedItems.forEach((item) => {
      item.orderIds.forEach((orderId) => allOrderIds.add(orderId));
    });

    // Get addresses from orders
    const addresses: ShippingAddress[] = [];
    const uniqueAddresses = new Map<string, ShippingAddress>();

    data?.forEach((order) => {
      if (allOrderIds.has(order.id)) {
        // Mock shipping address - in real app, this would come from order.shippingAddress
        const addressKey = `${order.buyerName}-${order.qoNumber}`;
        if (!uniqueAddresses.has(addressKey)) {
          const address: ShippingAddress = {
            id: `addr-${order.id}`,
            line1: `123 ${order.buyerName} Street`, // Mock address
            subdistrict: 'Sukhumvit',
            district: 'Watthana',
            province: 'Bangkok',
            postcode: '10110',
            phone: '02-123-4567',
            buyerName: order.buyerName,
            qoNumber: order.qoNumber,
          };
          uniqueAddresses.set(addressKey, address);
          addresses.push(address);
        }
      }
    });

    setAvailableAddresses(addresses);
    setIsSingleOrder(addresses.length === 1);
    setCreateShipmentModalOpen(true);

    // Pre-fill form with default address and quantities
    const initialQuantities: Record<string, number> = {};
    selectedItems.forEach((item) => {
      const key = item.productSku || item.productName;
      // Default to 1 if quantity > 1, otherwise use the total quantity
      initialQuantities[key] = item.totalQuantity > 1 ? 1 : item.totalQuantity;
    });

    form.setFieldsValue({
      address: addresses.length === 1 ? addresses[0].id : undefined,
      quantities: initialQuantities,
    });
  };

  const handleClearSelection = () => {
    setSelectedRowKeys([]);
  };

  const handleDeselect = () => {
    setSelectedRowKeys([]);
  };

  const handleShipmentSubmit = async (values: { address: string; quantities: Record<string, number> }) => {
    try {
      // TODO: Replace with API call
      // const response = await createShipment({
      //   productKeys: selectedRowKeys,
      //   addressId: values.address,
      //   quantities: values.quantities,
      // });
      // const shipmentNo = response.shipmentNo; // Get auto-generated shipment number from API

      // Mock: Auto-generate shipment number after successful creation
      const shipmentNo = `SHIP-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

      // Get all selected items to find which orders they belong to
      const selectedItems = filteredItems.filter((item) => {
        const key = item.productSku || item.productName;
        return selectedRowKeys.includes(key);
      });

      // Track which orders are part of this shipment
      // Only include orders that have products being shipped in this shipment
      const ordersInShipment = new Set<string>();
      const shipmentProducts: Array<{
        productKey: string;
        productName: string;
        productSku?: string;
        quantity: number;
        orderId: string;
      }> = [];
      
      // For each selected product, determine which orders it comes from
      // and verify the quantities being shipped
      selectedItems.forEach((item) => {
        const key = item.productSku || item.productName;
        const shippedQty = values.quantities[key] || 0;
        
        // If we're shipping this product, include all orders that contain it
        // (since we're shipping from the aggregated pool)
        if (shippedQty > 0) {
          // Get the actual orders to find matching items
          const ordersWithProduct = data?.filter((order) => 
            item.orderIds.includes(order.id) &&
            order.items.some((orderItem) => {
              const itemKey = orderItem.productSku || orderItem.productName;
              return itemKey === key;
            })
          ) || [];
          
          ordersWithProduct.forEach((order) => {
            ordersInShipment.add(order.id);
            
            // Find the matching item in the order to get the exact quantity shipped
            const orderItem = order.items.find((oi) => {
              const itemKey = oi.productSku || oi.productName;
              return itemKey === key;
            });
            
            if (orderItem) {
              // Calculate the proportion of quantity shipped from this order
              // For simplicity, we'll use the shipped quantity divided by number of orders
              // In a real system, this would be more sophisticated
              const quantityPerOrder = shippedQty / item.orderIds.length;
              
              shipmentProducts.push({
                productKey: key,
                productName: item.productName,
                productSku: item.productSku,
                quantity: quantityPerOrder,
                orderId: order.id,
              });
            }
          });
        }
      });

      // Store shipment products
      createShipment(shipmentNo, shipmentProducts);

      // Update only orders that are part of this shipment to SHIPPED status
      ordersInShipment.forEach((orderId) => {
        updateOrderShipment(orderId, shipmentNo, OrderStatus.SHIPPED);
      });

      // Update shipment numbers in state
      const newShipmentNumbers = { ...shipmentNumbers };
      const newShippedQuantities = { ...shippedQuantities };

      // Update quantities for each selected product
      selectedRowKeys.forEach((key) => {
        const productKey = key as string;
        newShipmentNumbers[productKey] = shipmentNo;
        
        // Add shipped quantity to the total shipped quantity for this product
        const shippedQty = values.quantities[productKey] || 0;
        newShippedQuantities[productKey] = (newShippedQuantities[productKey] || 0) + shippedQty;
      });

      setShipmentNumbers(newShipmentNumbers);
      setShippedQuantities(newShippedQuantities);

      // Show success message with clickable link to view shipped orders
      const key = `shipment-${shipmentNo}`;
      message.success({
        content: (
          <span>
            Shipment {shipmentNo} created successfully for {selectedRowKeys.length} product(s).{' '}
            <a
              onClick={() => {
                message.destroy(key);
                navigate('/orders', { state: { activeTab: OrderStatus.SHIPPED } });
              }}
              style={{ textDecoration: 'underline', cursor: 'pointer', fontWeight: 500 }}
            >
              View Shipped Orders
            </a>
          </span>
        ),
        key,
        duration: 5,
      });
      
      setCreateShipmentModalOpen(false);
      setSelectedRowKeys([]);
      form.resetFields();
      setAvailableAddresses([]);
      
      // Invalidate queries to refresh order list
      queryClient.invalidateQueries({ queryKey: ['orders'] });
      queryClient.invalidateQueries({ queryKey: ['bulkOrders'] });
    } catch (error) {
      console.error('Failed to create shipment:', error);
      message.error('Failed to create shipment');
    }
  };

  const rowSelection = {
    selectedRowKeys,
    onChange: (selectedKeys: React.Key[]) => {
      setSelectedRowKeys(selectedKeys);
    },
    getCheckboxProps: (record: BulkOrderItem) => {
      const key = record.productSku || record.productName;
      return {
        disabled: !!shipmentNumbers[key], // Disable if already has shipment number
      };
    },
  };

  return (
    <div className="flex min-h-screen bg-background">
      <Sidebar activeKey={activeMenu} onSelect={setActiveMenu} />
      <div className="flex-1 ml-64">
        <Header />
        <main className="p-6">
          <div className="max-w-7xl mx-auto space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div>
                <div className="flex items-center gap-3 mb-2">
                  <Button
                    type="text"
                    icon={<ArrowLeft size={18} />}
                    onClick={() => navigate('/orders')}
                  >
                    Back to Orders
                  </Button>
                </div>
                <h1 className="text-3xl font-bold">Bulk Order Management</h1>
                <p className="text-muted-foreground mt-1">
                  Aggregated view of all items from CONFIRMED orders
                </p>
              </div>
              <Space>
                <Button icon={<Download size={16} />} onClick={handleExport}>
                  Export
                </Button>
              </Space>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <Card>
                <div className="text-sm text-muted-foreground">Total Products</div>
                <div className="text-2xl font-bold mt-1">{filteredItems.length}</div>
              </Card>
              <Card>
                <div className="text-sm text-muted-foreground">Total Orders</div>
                <div className="text-2xl font-bold mt-1">
                  {data?.length || 0}
                </div>
              </Card>
              <Card>
                <div className="text-sm text-muted-foreground">Total Items</div>
                <div className="text-2xl font-bold mt-1">
                  {filteredItems.reduce((sum, item) => sum + item.totalQuantity, 0).toLocaleString()}
                </div>
              </Card>
              <Card>
                <div className="text-sm text-muted-foreground">Selected</div>
                <div className="text-2xl font-bold mt-1">
                  {selectedRowKeys.length}
                </div>
              </Card>
            </div>

            {/* Search */}
            <Card>
              <Input
                placeholder="Search by product name, SKU, or QO number..."
                prefix={<Search size={16} />}
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                allowClear
                size="large"
              />
            </Card>

            {/* Table */}
            <Card>
              <Table
                columns={columns}
                dataSource={filteredItems}
                rowKey={(record) => record.productSku || record.productName}
                loading={isLoading || isFetching}
                rowSelection={rowSelection}
                pagination={{
                  pageSize: 20,
                  showSizeChanger: true,
                  showTotal: (total) => `Total ${total} products`,
                }}
                scroll={{ x: 800 }}
              />
            </Card>
          </div>
        </main>
      </div>

      {/* Floating Action Bar - Shows when items are selected */}
      {selectedRowKeys.length > 0 && (
        <div className="fixed bottom-6 left-1/2 transform -translate-x-1/2 z-50">
          <div className="bg-gray-800 text-white rounded-lg shadow-2xl px-6 py-4 flex items-center gap-4 min-w-[400px]">
            {/* Close/Clear Selection Button */}
            <button
              onClick={handleClearSelection}
              className="flex items-center justify-center w-8 h-8 rounded-full bg-gray-700 hover:bg-gray-600 transition-colors"
              aria-label="Clear selection"
            >
              <X size={18} />
            </button>

            {/* Selection Count */}
            <div className="flex-1 text-sm font-medium">
              เลือกแล้ว {selectedRowKeys.length} รายการ
            </div>

            {/* Action Icons */}
            <div className="flex items-center gap-3">
              {/* Create Shipment Icon */}
              <button
                onClick={handleCreateShipment}
                className="flex items-center justify-center w-10 h-10 rounded-lg bg-blue-600 hover:bg-blue-700 transition-colors"
                aria-label="Create Shipment"
                title="Create Shipment"
              >
                <Package size={20} />
              </button>

              {/* Deselect Icon */}
              <button
                onClick={handleDeselect}
                className="flex items-center justify-center w-10 h-10 rounded-lg bg-gray-700 hover:bg-gray-600 transition-colors"
                aria-label="Deselect"
                title="Deselect"
              >
                <Square size={20} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Create Shipment Modal */}
      <Modal
        title="Create Shipment"
        open={createShipmentModalOpen}
        onCancel={() => {
          setCreateShipmentModalOpen(false);
          form.resetFields();
          setAvailableAddresses([]);
        }}
        footer={null}
        width={600}
        maskClosable={false}
        getContainer={false}
        style={{ top: 20 }}
        styles={{ 
          body: {
            maxHeight: 'calc(100vh - 200px)', 
            overflowY: 'auto',
            paddingBottom: 0,
            display: 'flex',
            flexDirection: 'column'
          }
        }}
      >
        <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
          <Form
            form={form}
            layout="vertical"
            onFinish={handleShipmentSubmit}
          >
          <div className="mb-4 p-3 bg-blue-50 rounded border border-blue-200">
            <div className="text-sm text-muted-foreground mb-1">
              Selected Products:
            </div>
            <div className="font-medium">
              {selectedRowKeys.length} product{selectedRowKeys.length !== 1 ? 's' : ''}
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              Shipment number will be auto-generated after successful creation
            </div>
          </div>

          {/* Product Quantities */}
          <Form.Item
            label="Product Quantities"
            name="quantities"
            rules={[{ required: true, message: 'Please set quantities for all products' }]}
          >
            <Form.Item shouldUpdate={(prevValues, currentValues) => 
              prevValues?.quantities !== currentValues?.quantities
            }>
              {({ getFieldValue }) => {
                const quantities = getFieldValue('quantities') || {};
                
                return (
                  <div className="space-y-3 border rounded p-4 bg-gray-50 max-h-96 overflow-y-auto">
                    {filteredItems
                      .filter((item) => {
                        const key = item.productSku || item.productName;
                        return selectedRowKeys.includes(key);
                      })
                      .map((item) => {
                        const key = item.productSku || item.productName;
                        // Use the adjusted quantity (already reduced by shipped quantities)
                        const maxQuantity = item.totalQuantity;
                        const hasMultipleQuantity = maxQuantity > 1;
                        const currentQuantity = quantities[key] || 0;
                        const remainingQuantity = maxQuantity - currentQuantity;

                        return (
                          <div key={key} className="flex items-center justify-between p-3 bg-white rounded border">
                            <div className="flex-1">
                              <div className="font-medium">{item.productName}</div>
                              {item.productSku && (
                                <div className="text-xs text-muted-foreground">SKU: {item.productSku}</div>
                              )}
                              <div className="text-xs text-muted-foreground mt-1">
                                Available: {maxQuantity.toLocaleString()} {item.unit}
                                {hasMultipleQuantity && currentQuantity > 0 && (
                                  <span className={`ml-2 ${remainingQuantity < 0 ? 'text-red-500 font-semibold' : remainingQuantity === 0 ? 'text-orange-500 font-semibold' : 'text-green-600 font-semibold'}`}>
                                    • Remain: {remainingQuantity.toLocaleString()} {item.unit}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="ml-4">
                              {hasMultipleQuantity ? (
                                <Form.Item
                                  name={['quantities', key]}
                                  rules={[
                                    { required: true, message: 'Required' },
                                    { type: 'number', min: 1, message: 'Min: 1' },
                                    {
                                      validator: (_, value) => {
                                        if (value && value > maxQuantity) {
                                          return Promise.reject(
                                            new Error(`Max: ${maxQuantity}`)
                                          );
                                        }
                                        return Promise.resolve();
                                      },
                                    },
                                  ]}
                                  className="mb-0"
                                >
                                  <InputNumber
                                    min={1}
                                    max={maxQuantity}
                                    placeholder="Qty"
                                    style={{ width: 120 }}
                                    addonAfter={item.unit}
                                  />
                                </Form.Item>
                              ) : (
                                <div className="text-sm text-muted-foreground px-3 py-1 bg-gray-100 rounded">
                                  {maxQuantity} {item.unit}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                  </div>
                );
              }}
            </Form.Item>
          </Form.Item>

          <Form.Item
            label="Shipping Address"
            name="address"
            rules={[{ required: true, message: 'Please select an address' }]}
          >
            {isSingleOrder ? (
              <div className="p-3 bg-gray-50 rounded border">
                <div className="font-medium mb-2">{availableAddresses[0]?.buyerName}</div>
                <div className="text-sm text-muted-foreground">
                  <div>{availableAddresses[0]?.line1}</div>
                  {availableAddresses[0]?.subdistrict && (
                    <div>
                      {availableAddresses[0].subdistrict}, {availableAddresses[0].district}
                    </div>
                  )}
                  {availableAddresses[0]?.province && (
                    <div>
                      {availableAddresses[0].province} {availableAddresses[0].postcode}
                    </div>
                  )}
                  {availableAddresses[0]?.phone && (
                    <div className="mt-1">Tel: {availableAddresses[0].phone}</div>
                  )}
                  <div className="mt-2">
                    <Tag color="blue">QO: {availableAddresses[0]?.qoNumber}</Tag>
                  </div>
                </div>
                <Form.Item name="address" hidden initialValue={availableAddresses[0]?.id}>
                  <Input type="hidden" />
                </Form.Item>
                <div className="text-xs text-muted-foreground mt-2">
                  All selected products are from the same order. Address is read-only.
                </div>
              </div>
            ) : (
              <Select
                placeholder="Select shipping address"
                showSearch
                filterOption={(input, option) => {
                  const searchText = input.toLowerCase();
                  const buyerName = (option as any)?.buyerName?.toLowerCase() || '';
                  const address = (option as any)?.address?.toLowerCase() || '';
                  const qoNumber = (option as any)?.qoNumber?.toLowerCase() || '';
                  return buyerName.includes(searchText) || 
                         address.includes(searchText) || 
                         qoNumber.includes(searchText);
                }}
                options={availableAddresses.map((addr) => {
                  const fullAddress = `${addr.line1}, ${addr.province} ${addr.postcode}`;
                  return {
                    label: `${addr.buyerName} - ${fullAddress} (${addr.qoNumber})`,
                    value: addr.id,
                    buyerName: addr.buyerName,
                    address: fullAddress,
                    qoNumber: addr.qoNumber,
                  };
                })}
                notFoundContent="No addresses found"
              />
            )}
          </Form.Item>
          </Form>
        </div>
        
        {/* Sticky Action Buttons */}
        <div style={{
          position: 'sticky',
          bottom: 0,
          background: '#fff',
          padding: '16px 0',
          borderTop: '1px solid #f0f0f0',
          marginTop: 'auto',
          zIndex: 10
        }}>
          <Space className="w-full justify-end">
            <Button onClick={() => {
              setCreateShipmentModalOpen(false);
              form.resetFields();
              setAvailableAddresses([]);
            }}>
              Cancel
            </Button>
            <Button type="primary" onClick={() => form.submit()}>
              Create Shipment
            </Button>
          </Space>
        </div>
      </Modal>
    </div>
  );
};

export default BulkOrder;
