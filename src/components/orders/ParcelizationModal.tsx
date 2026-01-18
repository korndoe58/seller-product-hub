import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, message, Space, Tag, Select, Input } from 'antd';
import { Package, Split } from 'lucide-react';
import { OrderItem } from '@/services/parcelService';
import { OrderStatus } from '@/types/order';
import { updateOrderShipment } from '@/data/mockOrdersStore';
import { createShipment } from '@/data/shipmentStore';
import { useNavigate } from 'react-router-dom';

const MOCK_USER_ID = 'user_123';

// Separate component for adding items to parcel
const AddItemToParcelForm: React.FC<{
  orderItems: OrderItem[];
  getRemainingQuantity: (item: OrderItem) => number;
  onAdd: (orderItemId: string, quantity: number) => void;
}> = ({ orderItems, getRemainingQuantity, onAdd }) => {
  const [form] = Form.useForm();
  const [selectedItemId, setSelectedItemId] = useState<string>('');

  const availableItems = orderItems.filter((item) => getRemainingQuantity(item) > 0);
  const selectedItem = orderItems.find((item) => item.id === selectedItemId);
  const maxQuantity = selectedItem ? getRemainingQuantity(selectedItem) : 0;

  const handleSubmit = (values: { orderItemId: string; quantity: number }) => {
    if (values.orderItemId && values.quantity > 0) {
      onAdd(values.orderItemId, values.quantity);
      form.resetFields();
      setSelectedItemId('');
    }
  };

  return (
    <Form form={form} layout="inline" onFinish={handleSubmit}>
      <Form.Item
        name="orderItemId"
        rules={[{ required: true, message: 'Please select an item' }]}
      >
        <Select
          placeholder="Select item"
          style={{ width: 250 }}
          onChange={(value) => setSelectedItemId(value)}
          allowClear
        >
          {availableItems.map((item) => {
            const remaining = getRemainingQuantity(item);
            return (
              <Select.Option key={item.id} value={item.id}>
                {item.productName} (Remaining: {remaining} {item.unit})
              </Select.Option>
            );
          })}
        </Select>
      </Form.Item>
      <Form.Item
        name="quantity"
        rules={[
          { required: true, message: 'Please enter quantity' },
          { type: 'number', min: 0.01, message: 'Quantity must be greater than 0' },
          {
            validator: (_, value) => {
              if (value && maxQuantity > 0 && value > maxQuantity) {
                return Promise.reject(
                  new Error(`Maximum available: ${maxQuantity} ${selectedItem?.unit || ''}`)
                );
              }
              return Promise.resolve();
            },
          },
        ]}
      >
        <InputNumber
          min={0.01}
          max={maxQuantity}
          step={0.01}
          placeholder="Qty"
          style={{ width: 120 }}
          disabled={!selectedItemId}
        />
      </Form.Item>
      <Form.Item>
        <Button type="primary" htmlType="submit" size="small" disabled={!selectedItemId}>
          Add
        </Button>
      </Form.Item>
    </Form>
  );
};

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

interface ParcelizationModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  order: {
    id: string;
    qoNumber: string;
    status: string;
    buyerName: string;
    items: OrderItem[];
  };
}

const ParcelizationModal: React.FC<ParcelizationModalProps> = ({
  open,
  onClose,
  onSuccess,
  order,
}) => {
  const navigate = useNavigate();
  const [form] = Form.useForm();
  const [availableAddresses, setAvailableAddresses] = useState<ShippingAddress[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open) {
      // Mock shipping address - in real app, this would come from order.shippingAddress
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
      setAvailableAddresses([address]);
      
      // Pre-fill form with address
      form.setFieldsValue({
        address: address.id,
      });
    }
  }, [open, order.id, order.buyerName, order.qoNumber, form]);

  const handleShipmentSubmit = async (values: { address: string }) => {
    try {
      setLoading(true);
      
      // Mock: Auto-generate shipment number after successful creation
      const shipmentNo = `SHIP-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;

      // Track shipment products - use full quantities from order items
      const shipmentProducts: Array<{
        productKey: string;
        productName: string;
        productSku?: string;
        quantity: number;
        orderId: string;
      }> = [];

      order.items.forEach((item) => {
        const key = item.productSku || item.productName;
        const quantity = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity;
        
        shipmentProducts.push({
          productKey: key,
          productName: item.productName,
          productSku: item.productSku,
          quantity: quantity,
          orderId: order.id,
        });
      });

      // Store shipment products
      createShipment(shipmentNo, shipmentProducts);

      // Update order status to SHIPPED and add shipment number
      updateOrderShipment(order.id, shipmentNo, OrderStatus.SHIPPED);

      // Show success message with clickable link to view shipped orders
      const key = `shipment-${shipmentNo}`;
      message.success({
        content: (
          <span>
            Shipment {shipmentNo} created successfully for order {order.qoNumber}.{' '}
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

      form.resetFields();
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to create shipment:', error);
      message.error('Failed to create shipment');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div>
          <div className="font-semibold text-lg">Create Shipment</div>
          <div className="text-sm text-muted-foreground mt-1">
            Order: {order.qoNumber}
          </div>
        </div>
      }
      open={open}
      onCancel={() => {
        onClose();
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
            Order Items:
          </div>
          <div className="font-medium">
            {order.items.length} product{order.items.length !== 1 ? 's' : ''}
          </div>
          <div className="text-xs text-muted-foreground mt-1">
            Shipment number will be auto-generated after successful creation
          </div>
        </div>

        {/* Product List - Read Only */}
        <Form.Item label="Products">
          <div className="space-y-2 border rounded p-4 bg-gray-50 max-h-96 overflow-y-auto">
            {order.items.map((item) => {
              const quantity = typeof item.quantity === 'string' 
                ? parseFloat(item.quantity) 
                : item.quantity;
              
              return (
                <div key={item.id} className="flex items-center justify-between p-3 bg-white rounded border">
                  <div className="flex-1">
                    <div className="font-medium">{item.productName}</div>
                    {item.productSku && (
                      <div className="text-xs text-muted-foreground">SKU: {item.productSku}</div>
                    )}
                  </div>
                  <div className="ml-4">
                    <div className="text-sm text-muted-foreground px-3 py-1 bg-gray-100 rounded">
                      {quantity.toLocaleString()} {item.unit}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </Form.Item>

        {/* Shipping Address */}
        <Form.Item
          label="Shipping Address"
          name="address"
          rules={[{ required: true, message: 'Please select an address' }]}
        >
          {availableAddresses.length === 1 ? (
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
                Address is read-only for this order.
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
          <Button 
            onClick={() => {
              onClose();
              form.resetFields();
              setAvailableAddresses([]);
            }}
            disabled={loading}
          >
            Cancel
          </Button>
          <Button 
            onClick={() => {
              // TODO: Implement split shipment functionality
              message.info('Split Shipment feature coming soon');
            }}
            disabled={loading}
            icon={<Split size={16} />}
          >
            Split Shipment
          </Button>
          <Button type="primary" onClick={() => form.submit()} loading={loading} icon={<Package size={16} />}>
            Create Shipment
          </Button>
        </Space>
      </div>
    </Modal>
  );
};

export default ParcelizationModal;
