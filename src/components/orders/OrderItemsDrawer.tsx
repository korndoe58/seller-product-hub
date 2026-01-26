import React from 'react';
import { Modal, Button, Tag } from 'antd';
import { getOrderProductsInShipment } from '@/data/shipmentStore';
import { OrderStatus } from '@/types/order';

interface OrderItem {
  id: string;
  productName: string;
  productSku?: string | null;
  quantity: number | string;
  unit: string;
  priceExVat: number | string;
  vatRate: number | string;
  vatAmount: number | string;
  lineTotalExVat: number | string;
  lineTotalIncVat: number | string;
}

interface OrderItemsDrawerProps {
  open: boolean;
  onClose: () => void;
  orderNumber: string;
  buyerName: string;
  items: OrderItem[];
  showVatInclusive: boolean;
  formatCurrency: (amount: number | string) => string;
  productFilter?: {
    productId?: string;
    productSku?: string;
    productName?: string;
  };
  orderStatus?: OrderStatus;
  shipmentNo?: string | null;
  orderId?: string;
}

const OrderItemsDrawer: React.FC<OrderItemsDrawerProps> = ({
  open,
  onClose,
  orderNumber,
  buyerName,
  items,
  showVatInclusive,
  formatCurrency,
  productFilter,
  orderStatus,
  shipmentNo,
  orderId,
}) => {
  // For SHIPPED status, filter items to show only those included in the shipment
  let displayItems = items;
  if (orderStatus === OrderStatus.SHIPPED && shipmentNo && orderId) {
    const shipmentProducts = getOrderProductsInShipment(orderId, shipmentNo);
    if (shipmentProducts.length > 0) {
      // Create a map of product keys to shipped quantities
      const shippedProductMap = new Map<string, number>();
      shipmentProducts.forEach((sp) => {
        shippedProductMap.set(sp.productKey, sp.quantity);
      });
      
      // Filter and map items to show only shipped products
      displayItems = items.filter((item) => {
        const key = item.productSku || item.productName;
        return shippedProductMap.has(key);
      }).map((item) => {
        const key = item.productSku || item.productName;
        const shippedQty = shippedProductMap.get(key) || 0;
        return {
          ...item,
          quantity: shippedQty, // Show shipped quantity instead of full quantity
        };
      });
    }
  }

  // Check if an item matches the product filter
  const isItemMatched = (item: OrderItem): boolean => {
    if (!productFilter) return false;
    
    if (productFilter.productId) {
      return item.id === productFilter.productId;
    }
    if (productFilter.productSku) {
      const searchTerm = productFilter.productSku.toLowerCase();
      return item.productSku?.toLowerCase().includes(searchTerm) || false;
    }
    if (productFilter.productName) {
      const searchTerm = productFilter.productName.toLowerCase();
      return item.productName.toLowerCase().includes(searchTerm);
    }
    return false;
  };

  const matchedItems = productFilter ? displayItems.filter(isItemMatched) : [];
  const hasMatches = matchedItems.length > 0;

  return (
    <Modal
      title={
        <div>
          <div className="font-semibold text-lg">Order Items</div>
          <div className="text-sm text-muted-foreground mt-1">
            {orderNumber} • {buyerName}
          </div>
          {hasMatches && (
            <div className="mt-2">
              <Tag color="blue">
                {matchedItems.length} matched item{matchedItems.length !== 1 ? 's' : ''}
              </Tag>
            </div>
          )}
        </div>
      }
      open={open}
      onCancel={onClose}
      footer={null}
      width={700}
      maskClosable={false}
      getContainer={false}
      style={{ top: 20 }}
      styles={{
        body: {
          maxHeight: 'calc(100vh - 200px)',
          overflowY: 'auto',
          paddingBottom: 0,
          display: 'flex',
          flexDirection: 'column',
        },
      }}
    >
      <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
        <div className="space-y-3">
        {displayItems.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            No items in shipment
          </div>
        ) : (
          displayItems.map((item, index) => {
          const isMatched = isItemMatched(item);
          return (
            <div
              key={item.id || index}
              className={`flex items-center justify-between p-4 rounded-lg border ${
                isMatched
                  ? 'bg-blue-50 border-blue-400 border-2'
                  : 'bg-muted/30 border-border'
              }`}
            >
              <div className="flex-1">
                {isMatched && (
                  <Tag color="blue" className="mb-2">Matched</Tag>
                )}
                <div className="font-medium text-base">{item.productName}</div>
                {item.productSku && (
                  <div className="text-sm text-muted-foreground mt-1">SKU: {item.productSku}</div>
                )}
              </div>
              <div className="text-right mr-6">
                <div className="text-sm font-medium">
                  {typeof item.quantity === 'string' ? item.quantity : item.quantity.toFixed(2)}{' '}
                  {item.unit}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  @ {formatCurrency(item.priceExVat)} ex VAT
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold text-base">
                  {showVatInclusive
                    ? formatCurrency(item.lineTotalIncVat)
                    : formatCurrency(item.lineTotalExVat)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">
                  VAT {typeof item.vatRate === 'string' ? item.vatRate : item.vatRate.toFixed(2)}%
                </div>
              </div>
            </div>
          );
        })
        )}
        </div>
        <div className="mt-6 pt-4 border-t border-border">
          <div className="flex justify-between items-center">
            <span className="text-sm text-muted-foreground">Total Items:</span>
            <span className="font-semibold">{displayItems.length}</span>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default OrderItemsDrawer;
