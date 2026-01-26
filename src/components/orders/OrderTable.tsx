import React, { useState, useMemo } from 'react';
import { Table, Tag, Button, Tooltip, Pagination, Badge } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Eye, Download, Printer, Copy, Paperclip, CheckCircle, XCircle, ExternalLink, Package, Truck } from 'lucide-react';
import { OrderStatus, PaymentMethod, PaymentStatus, FulfillmentStatus } from '@/types/order';
import { paymentMethodRequiresSlip } from '@/services/paymentService';
import AttachSlipModal from './AttachSlipModal';
import ApproveRejectPaymentModal from './ApproveRejectPaymentModal';
import OrderItemsDrawer from './OrderItemsDrawer';
import ParcelizationModal from './ParcelizationModal';
import DeliveryProofModal from './DeliveryProofModal';
import { message, Modal } from 'antd';
import { getOrderProductsInShipment } from '@/data/shipmentStore';
import { updateOrderStatus } from '@/data/mockOrdersStore';

// Mock user role - in real app, get from auth context
const MOCK_USER_ROLE = 'FINANCE'; // ADMIN, FINANCE, STAFF
const MOCK_USER_ID = 'user_123';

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

interface Order {
  id: string;
  qoNumber: string;
  sellerBranch: {
    branchName: string;
    merchant: {
      displayName: string;
      organization: {
        name: string;
      };
    };
  };
  buyerName: string;
  buyerOrg?: {
    name: string;
  } | null;
  status: OrderStatus;
  fulfillmentStatus?: FulfillmentStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  totalExVat: number | string;
  totalVat: number | string;
  totalIncVat: number | string;
  quotationRef?: string | null;
  shipmentNo?: string | null;
  createdAt: string | Date;
  items: OrderItem[];
  paymentEvidence?: {
    id: string;
    evidenceUrl: string;
    version: number;
    uploadedAt: Date | string;
    paidAt?: Date | string;
    transferReference?: string;
    bankName?: string;
    amountPaid?: number;
  } | null;
}

interface OrderTableProps {
  orders: Order[];
  loading?: boolean;
  showVatInclusive: boolean;
  activeTab?: 'all' | OrderStatus;
  productFilter?: {
    productId?: string;
    productSku?: string;
    productName?: string;
  };
  pagination: {
    current: number;
    pageSize: number;
    total: number;
    onChange: (page: number, pageSize: number) => void;
  };
  onSort?: (sortBy: 'createdAt' | 'totalIncVat' | 'status', sortOrder: 'asc' | 'desc') => void;
  onRefresh?: () => void;
}

const OrderTable: React.FC<OrderTableProps> = ({
  orders,
  loading,
  showVatInclusive,
  activeTab,
  productFilter,
  pagination,
  onSort,
  onRefresh,
}) => {
  const [attachSlipModalOpen, setAttachSlipModalOpen] = useState(false);
  const [approveRejectModalOpen, setApproveRejectModalOpen] = useState(false);
  const [parcelizationModalOpen, setParcelizationModalOpen] = useState(false);
  const [deliveryProofModalOpen, setDeliveryProofModalOpen] = useState(false);
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [itemsDrawerOpen, setItemsDrawerOpen] = useState(false);
  const [selectedOrderForDrawer, setSelectedOrderForDrawer] = useState<Order | null>(null);
  const [expandedPaymentGroups, setExpandedPaymentGroups] = useState<Set<string>>(new Set());

  const formatCurrency = (amount: number | string): string => {
    const num = typeof amount === 'string' ? parseFloat(amount) : amount;
    return `฿${num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  const formatDate = (date: string | Date): string => {
    const d = typeof date === 'string' ? new Date(date) : date;
    return d.toLocaleDateString('en-GB', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  };

  const getStatusTag = (status: OrderStatus) => {
    const config: Record<OrderStatus, { color: string; text: string }> = {
      [OrderStatus.DRAFT]: { color: 'default', text: 'New' },
      [OrderStatus.PENDING]: { color: 'warning', text: 'Pending' },
      [OrderStatus.CONFIRMED]: { color: 'processing', text: 'Confirmed' },
      [OrderStatus.PROCESSING]: { color: 'processing', text: 'Processing' },
      [OrderStatus.SHIPPED]: { color: 'blue', text: 'Shipped' },
      [OrderStatus.DELIVERED]: { color: 'success', text: 'Delivered' },
      [OrderStatus.CANCELLED]: { color: 'error', text: 'Cancelled' },
      [OrderStatus.REFUNDED]: { color: 'error', text: 'Refunded' },
    };
    const { color, text } = config[status];
    return <Tag color={color}>{text}</Tag>;
  };

  const getPaymentMethodLabel = (method: PaymentMethod): string => {
    const labels: Record<PaymentMethod, string> = {
      [PaymentMethod.CREDIT_LINE]: 'Credit Line',
      [PaymentMethod.BANK_TRANSFER]: 'Bank Transfer',
      [PaymentMethod.CREDIT_CARD]: 'Credit Card',
      [PaymentMethod.CASH]: 'Cash',
      [PaymentMethod.OTHER]: 'Other',
    };
    return labels[method] || method;
  };

  const getPaymentStatusTag = (status: PaymentStatus) => {
    const config: Record<PaymentStatus, { color: string; text: string }> = {
      [PaymentStatus.PENDING]: { color: 'default', text: 'Pending' },
      [PaymentStatus.SUBMITTED]: { color: 'processing', text: 'Submitted' },
      [PaymentStatus.VERIFIED]: { color: 'success', text: 'Verified' },
      [PaymentStatus.REJECTED]: { color: 'error', text: 'Rejected' },
      [PaymentStatus.REFUNDED]: { color: 'warning', text: 'Refunded' },
    };
    const { color, text } = config[status];
    return <Tag color={color}>{text}</Tag>;
  };

  const canAttachSlip = (order: Order): boolean => {
    // Don't show attach slip for DRAFT (New) status orders
    if (order.status === OrderStatus.DRAFT) return false;
    if (!paymentMethodRequiresSlip(order.paymentMethod)) return false;
    if (!['ADMIN', 'FINANCE'].includes(MOCK_USER_ROLE)) return false;
    return [PaymentStatus.PENDING, PaymentStatus.SUBMITTED].includes(order.paymentStatus);
  };

  const canApproveReject = (order: Order): boolean => {
    // Don't show approve/reject for DRAFT (New) status orders
    if (order.status === OrderStatus.DRAFT) return false;
    if (!['ADMIN', 'FINANCE'].includes(MOCK_USER_ROLE)) return false;
    if (order.paymentStatus !== PaymentStatus.SUBMITTED) return false;
    // Only show approve/reject icon if slip is attached
    return !!order.paymentEvidence;
  };

  const canParcelize = (order: Order): boolean => {
    // Only CONFIRMED orders with VERIFIED payment status can be parcelized
    return order.status === OrderStatus.CONFIRMED && order.paymentStatus === PaymentStatus.VERIFIED;
  };

  const canCancel = (order: Order): boolean => {
    // Only DRAFT (New), PENDING, and CONFIRMED orders can be cancelled
    return (
      order.status === OrderStatus.DRAFT ||
      order.status === OrderStatus.PENDING ||
      order.status === OrderStatus.CONFIRMED
    );
  };

  const canConfirmDelivery = (order: Order): boolean => {
    // Only SHIPPED orders can have delivery confirmed
    return order.status === OrderStatus.SHIPPED;
  };

  const handleParcelize = (order: Order) => {
    setSelectedOrder(order);
    setParcelizationModalOpen(true);
  };

  const handleCancel = (order: Order) => {
    Modal.confirm({
      title: 'Cancel Order',
      content: `Are you sure you want to cancel order ${order.qoNumber}? This action cannot be undone.`,
      okText: 'Yes, Cancel Order',
      okType: 'danger',
      cancelText: 'No',
      onOk: async () => {
        try {
          // Update order status to CANCELLED
          updateOrderStatus(order.id, OrderStatus.CANCELLED);
          message.success(`Order ${order.qoNumber} has been cancelled`);
          
          // Refresh the order list
          if (onRefresh) {
            onRefresh();
          }
        } catch (error) {
          console.error('Failed to cancel order:', error);
          message.error('Failed to cancel order. Please try again.');
        }
      },
    });
  };

  const handleConfirmDelivery = (order: Order) => {
    setSelectedOrder(order);
    setDeliveryProofModalOpen(true);
  };

  const handleAttachSlip = (order: Order) => {
    setSelectedOrder(order);
    setAttachSlipModalOpen(true);
  };

  const handleApproveReject = (order: Order) => {
    setSelectedOrder(order);
    setApproveRejectModalOpen(true);
  };

  const handleSlipSuccess = () => {
    message.success('Payment slip uploaded successfully');
    onRefresh?.();
  };

  const handlePaymentActionSuccess = () => {
    // Check if we need to update multiple orders (from group)
    const selectedOrderWithGroup = selectedOrder as any;
    if (selectedOrderWithGroup?._isGroup && selectedOrderWithGroup?._groupOrders) {
      message.success(`Payment status updated successfully for ${selectedOrderWithGroup._groupOrders.length} orders`);
    } else {
      message.success('Payment status updated successfully');
    }
    onRefresh?.();
  };

  const handleView = (orderId: string) => {
    // TODO: Navigate to order detail page
    message.info(`View order ${orderId}`);
  };

  const handleDownload = (order: Order) => {
    // TODO: Implement download
    message.info(`Downloading order ${order.qoNumber}`);
  };

  const handlePrint = (order: Order) => {
    // Trigger browser print dialog
    window.print();
  };

  const handleCopyQO = (qoNumber: string) => {
    navigator.clipboard.writeText(qoNumber);
    message.success('QO number copied to clipboard');
  };


  // Items to show in Product/Quantity (SHIPPED: only shipped products with shipped qty)
  const getDisplayItems = (items: OrderItem[], order: Order): OrderItem[] => {
    if (items.length === 0) return [];
    if (order.status !== OrderStatus.SHIPPED || !order.shipmentNo) return items;
    const shipmentProducts = getOrderProductsInShipment(order.id, order.shipmentNo);
    if (shipmentProducts.length === 0) return items;
    const map = new Map<string, number>();
    shipmentProducts.forEach((sp) => map.set(sp.productKey, sp.quantity));
    return items
      .filter((item) => map.has(item.productSku || item.productName))
      .map((item) => ({
        ...item,
        quantity: map.get(item.productSku || item.productName) || 0,
      }));
  };

  // Find matched items when product filter is active
  const getMatchedItems = (items: OrderItem[]) => {
    if (!productFilter) return [];
    
    return items.filter((item) => {
      if (productFilter.productId) {
        return item.id === productFilter.productId;
      }
      if (productFilter.productSku) {
        const searchTerm = productFilter.productSku.toLowerCase();
        return item.productSku?.toLowerCase().includes(searchTerm);
      }
      if (productFilter.productName) {
        const searchTerm = productFilter.productName.toLowerCase();
        return item.productName.toLowerCase().includes(searchTerm);
      }
      return false;
    });
  };

  // Render a single product line (name, SKU, optional qty for SHIPPED)
  const renderProductLine = (item: OrderItem, order: Order, isMatched: boolean) => (
    <div className={isMatched ? 'bg-blue-50/50 -mx-1 px-1 rounded' : ''}>
      {isMatched && <Tag color="blue" className="mb-0.5 text-xs">Matched</Tag>}
      <div className="font-medium text-sm">{item.productName}</div>
      {item.productSku && (
        <div className="text-xs text-muted-foreground">SKU: {item.productSku}</div>
      )}
      {order.status === OrderStatus.SHIPPED && (
        <div className="text-xs text-blue-600">
          Qty: {typeof item.quantity === 'string'
            ? parseFloat(item.quantity).toFixed(2)
            : item.quantity.toFixed(2)} {item.unit}
        </div>
      )}
    </div>
  );

  const renderProductSummary = (items: OrderItem[], order: Order) => {
    const displayItems = getDisplayItems(items, order);
    if (displayItems.length === 0) {
      return order.status === OrderStatus.SHIPPED
        ? <span className="text-muted-foreground">No items in shipment</span>
        : <span className="text-muted-foreground">No items</span>;
    }

    const matchedItems = productFilter ? getMatchedItems(displayItems) : [];
    const hasMatches = matchedItems.length > 0;
    const MAX_LIST = 3;
    const showList = displayItems.slice(0, MAX_LIST);
    const hasMore = displayItems.length > MAX_LIST;

    return (
      <div>
        {hasMatches && (
          <Tag color="blue" className="mb-1 text-xs">
            {matchedItems.length} matched item{matchedItems.length !== 1 ? 's' : ''}
          </Tag>
        )}
        <ul className="list-none pl-0 space-y-0">
          {showList.map((item) => (
            <li key={item.id} className="min-h-[2.5rem] py-1.5 border-b border-border/50 last:border-0 flex items-start">
              {renderProductLine(item, order, hasMatches && matchedItems.includes(item))}
            </li>
          ))}
        </ul>
        {hasMore && (
          <div className="mt-1.5">
            <Button
              type="link"
              size="small"
              icon={<ExternalLink size={14} />}
              onClick={(e) => {
                e.stopPropagation();
                handleViewAllItems(order);
              }}
              className="p-0 h-auto"
            >
              View all {displayItems.length} items
            </Button>
          </div>
        )}
      </div>
    );
  };

  const handleViewAllItems = (order: Order) => {
    setSelectedOrderForDrawer(order);
    setItemsDrawerOpen(true);
  };

  // Determine if we should show Shipment No column
  // Only show for SHIPPED, DELIVERED, CANCELLED, REFUNDED statuses
  const shouldShowShipmentColumn = orders.some((order) => 
    order.status === OrderStatus.SHIPPED ||
    order.status === OrderStatus.DELIVERED ||
    order.status === OrderStatus.CANCELLED ||
    order.status === OrderStatus.REFUNDED
  );

  // Group PENDING orders by payment number (transferReference)
  const groupedPendingOrders = useMemo(() => {
    if (activeTab !== OrderStatus.PENDING) {
      return null;
    }

    const groups = new Map<string, Order[]>();
    const ungrouped: Order[] = [];

    orders.forEach((order) => {
      // Use transferReference as payment number if available
      const paymentNo = order.paymentEvidence?.transferReference;
      
      if (paymentNo && paymentNo.trim() !== '') {
        // Group by payment number (transferReference)
        if (!groups.has(paymentNo)) {
          groups.set(paymentNo, []);
        }
        groups.get(paymentNo)!.push(order);
      } else {
        // Orders without payment number (transferReference) go to ungrouped
        ungrouped.push(order);
      }
    });

    return { groups, ungrouped };
  }, [orders, activeTab]);

  // Prepare data source for PENDING tab with grouping
  const tableDataSource = useMemo(() => {
    if (activeTab === OrderStatus.PENDING && groupedPendingOrders) {
      const dataSource: any[] = [];
      
      // Add grouped orders
      groupedPendingOrders.groups.forEach((groupOrders, paymentNo) => {
        if (groupOrders.length > 1) {
          // Multiple orders in this payment - create a group row
          const totalAmount = groupOrders.reduce((sum, order) => {
            const amount = typeof order.totalIncVat === 'string' 
              ? parseFloat(order.totalIncVat) 
              : order.totalIncVat;
            return sum + amount;
          }, 0);
          
          // Get payment info from first order (assuming all orders in group have same payment)
          const firstOrder = groupOrders[0];
          dataSource.push({
            id: `group-${paymentNo}`,
            isGroup: true,
            paymentNo: paymentNo,
            orderCount: groupOrders.length,
            totalAmount: totalAmount,
            orders: groupOrders,
            buyerName: firstOrder?.buyerName || '',
            createdAt: firstOrder?.createdAt || new Date(),
            paymentMethod: firstOrder?.paymentMethod,
            paymentStatus: firstOrder?.paymentStatus,
            status: firstOrder?.status,
            paymentEvidence: firstOrder?.paymentEvidence,
          });
        } else {
          // Single order - add directly
          dataSource.push(groupOrders[0]);
        }
      });
      
      // Add ungrouped orders
      groupedPendingOrders.ungrouped.forEach((order) => {
        dataSource.push(order);
      });
      
      return dataSource;
    }
    
    return orders;
  }, [orders, activeTab, groupedPendingOrders]);

  const columns: ColumnsType<any> = [
    // Show Payment No column only for PENDING tab
    ...(activeTab === OrderStatus.PENDING ? [{
      title: 'Payment No',
      key: 'paymentNo',
      width: 150,
      render: (_, record) => {
        if (record.isGroup) {
          return (
            <div>
              <Tag color="blue" className="font-mono text-xs">
                {record.paymentNo}
              </Tag>
              <div className="text-xs text-muted-foreground mt-1">
                {record.orderCount} order{record.orderCount !== 1 ? 's' : ''}
              </div>
            </div>
          );
        }
        const paymentNo = record.paymentEvidence?.transferReference;
        if (paymentNo) {
          return (
            <Tag color="blue" className="font-mono text-xs">
              {paymentNo}
            </Tag>
          );
        }
        return (
          <Tag color="default" className="font-mono text-xs">
            No Payment No
          </Tag>
        );
      },
    }] : []),
    {
      title: 'Branch',
      key: 'branch',
      width: 150,
      render: (_, record) => {
        if (record.isGroup) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <div>
            <div className="font-medium">{record.sellerBranch.branchName}</div>
            <div className="text-xs text-muted-foreground">
              {record.sellerBranch.merchant.displayName}
            </div>
          </div>
        );
      },
    },
    // Conditionally include Shipment No column
    ...(shouldShowShipmentColumn ? [{
      title: 'Shipment No',
      key: 'shipmentNo',
      width: 150,
      render: (_: any, record: Order) => {
        // Only show shipment number for specific statuses
        const showForStatus = 
          record.status === OrderStatus.SHIPPED ||
          record.status === OrderStatus.DELIVERED ||
          record.status === OrderStatus.CANCELLED ||
          record.status === OrderStatus.REFUNDED;
        
        if (!showForStatus) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        
        if (!record.shipmentNo) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <Tag color="blue" className="font-mono text-xs">
            {record.shipmentNo}
          </Tag>
        );
      },
    }] : []),
    {
      title: 'QO / Buyer',
      key: 'qoBuyer',
      width: 200,
      render: (_, record) => {
        if (record.isGroup) {
          return (
            <div>
              <div className="font-medium text-blue-600">
                Payment Group: {record.paymentNo}
              </div>
              <div className="text-sm text-foreground mt-1">{record.buyerName}</div>
              <div className="text-xs text-muted-foreground mt-1">
                Total: {formatCurrency(record.totalAmount)}
              </div>
            </div>
          );
        }
        return (
          <div>
            <div className="flex items-center gap-2">
              <span className="font-medium">{record.qoNumber}</span>
              <Tooltip title="Copy QO number">
                <Button
                  type="text"
                  size="small"
                  icon={<Copy size={12} />}
                  onClick={() => handleCopyQO(record.qoNumber)}
                />
              </Tooltip>
            </div>
            <div className="text-sm text-foreground mt-1">{record.buyerName}</div>
            {record.buyerOrg && (
              <div className="text-xs text-muted-foreground">{record.buyerOrg.name}</div>
            )}
            {record.quotationRef && (
              <div className="text-xs text-muted-foreground mt-1">
                Ref: {record.quotationRef}
              </div>
            )}
          </div>
        );
      },
    },
    {
      title: 'Products',
      key: 'products',
      width: 250,
      render: (_, record) => {
        if (record.isGroup) {
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <div>
            {renderProductSummary(record.items, record)}
          </div>
        );
      },
    },
    {
      title: 'Quantity',
      key: 'quantity',
      width: 140,
      align: 'right',
      render: (_, record) => {
        if (record.isGroup) {
          const totalQty = record.orders.reduce((sum: number, order: Order) => {
            const orderQty = order.items.reduce((itemSum, item) => {
              const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity;
              return itemSum + qty;
            }, 0);
            return sum + orderQty;
          }, 0);
          return <span className="font-medium">{totalQty.toFixed(2)}</span>;
        }
        const displayItems = getDisplayItems(record.items, record);
        if (displayItems.length === 0) return <span className="text-muted-foreground">-</span>;
        const MAX_LIST = 3;
        const showList = displayItems.slice(0, MAX_LIST);
        const hasMore = displayItems.length > MAX_LIST;
        return (
          <ul className="list-none pl-0 space-y-0 text-right">
            {showList.map((item) => {
              const qty = typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity;
              return (
                <li key={item.id} className="min-h-[2.5rem] py-1.5 flex items-center justify-end border-b border-border/50 last:border-0 font-medium text-sm">
                  {qty.toFixed(2)} {item.unit}
                </li>
              );
            })}
            {hasMore && (
              <li className="min-h-[2.5rem] py-1.5 flex items-center justify-end border-b border-border/50 last:border-0 text-xs text-muted-foreground">
                +{displayItems.length - MAX_LIST} more
              </li>
            )}
          </ul>
        );
      },
    },
    {
      title: 'Amount',
      key: 'amount',
      width: 150,
      align: 'right',
      render: (_, record) => {
        if (record.isGroup) {
          return (
            <div className="text-right">
              <div className="font-medium text-blue-600">{formatCurrency(record.totalAmount)}</div>
              <div className="text-xs text-muted-foreground">
                {record.orderCount} order{record.orderCount !== 1 ? 's' : ''}
              </div>
            </div>
          );
        }
        const total = showVatInclusive
          ? (typeof record.totalIncVat === 'string'
              ? parseFloat(record.totalIncVat)
              : record.totalIncVat)
          : (typeof record.totalExVat === 'string'
              ? parseFloat(record.totalExVat)
              : record.totalExVat);
        const vat = typeof record.totalVat === 'string' ? parseFloat(record.totalVat) : record.totalVat;

        return (
          <div className="text-right">
            <div className="font-medium text-foreground">{formatCurrency(total)}</div>
            {showVatInclusive ? (
              <div className="text-xs text-muted-foreground">
                Ex VAT: {formatCurrency(record.totalExVat)}
              </div>
            ) : (
              <div className="text-xs text-muted-foreground">
                VAT: {formatCurrency(vat)}
              </div>
            )}
          </div>
        );
      },
    },
    // Hide Payment and Payment Status columns for DRAFT (New) status
    ...(activeTab !== OrderStatus.DRAFT ? [
      {
        title: 'Payment',
        key: 'payment',
        width: 150,
        render: (_, record) => {
          if (record.isGroup) {
            return (
              <div>
                <Tag className="mb-1">{getPaymentMethodLabel(record.paymentMethod)}</Tag>
                {record.paymentEvidence && (
                  <div className="flex items-center gap-1 text-xs text-muted-foreground">
                    <Paperclip size={12} />
                    <span>Slip Attached</span>
                  </div>
                )}
                {!record.paymentEvidence && paymentMethodRequiresSlip(record.paymentMethod) && (
                  <div className="text-xs text-orange-500">Slip Required</div>
                )}
              </div>
            );
          }
          return (
            <div>
              <Tag className="mb-1">{getPaymentMethodLabel(record.paymentMethod)}</Tag>
              {record.paymentEvidence && (
                <div className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Paperclip size={12} />
                  <span>Slip Attached</span>
                </div>
              )}
              {!record.paymentEvidence && paymentMethodRequiresSlip(record.paymentMethod) && (
                <div className="text-xs text-orange-500">Slip Required</div>
              )}
            </div>
          );
        },
      },
      {
        title: 'Payment Status',
        key: 'paymentStatus',
        width: 130,
        render: (_, record) => {
          if (record.isGroup) {
            return getPaymentStatusTag(record.paymentStatus);
          }
          return getPaymentStatusTag(record.paymentStatus);
        },
      },
    ] : []),
    {
      title: 'Status',
      key: 'status',
      width: 120,
      render: (_, record) => {
        if (record.isGroup) {
          return getStatusTag(record.status);
        }
        return getStatusTag(record.status);
      },
    },
    {
      title: 'Date',
      key: 'date',
      width: 100,
      render: (_, record) => {
        if (record.isGroup) {
          return formatDate(record.createdAt);
        }
        return formatDate(record.createdAt);
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 200,
      fixed: 'right',
      render: (_, record) => {
        if (record.isGroup) {
          // For group rows, show approve/reject action if applicable
          // Use first order to determine if approve/reject is available
          const firstOrder = record.orders?.[0];
          if (firstOrder && canApproveReject(firstOrder)) {
            return (
              <div className="flex items-center gap-1 flex-wrap">
                <Tooltip title="Approve/Reject Payment (All Orders in Group)">
                  <Button
                    type="text"
                    size="small"
                    icon={<CheckCircle size={16} />}
                    onClick={() => {
                      // Store the group record for handling in modal
                      setSelectedOrder({ ...firstOrder, _isGroup: true, _groupOrders: record.orders });
                      setApproveRejectModalOpen(true);
                    }}
                  />
                </Tooltip>
              </div>
            );
          }
          return <span className="text-muted-foreground text-sm">-</span>;
        }
        return (
          <div className="flex items-center gap-1 flex-wrap">
            <Tooltip title="View">
              <Button
                type="text"
                size="small"
                icon={<Eye size={16} />}
                onClick={() => handleView(record.id)}
              />
            </Tooltip>
            <Tooltip title="Download">
              <Button
                type="text"
                size="small"
                icon={<Download size={16} />}
                onClick={() => handleDownload(record)}
              />
            </Tooltip>
            <Tooltip title="Print">
              <Button
                type="text"
                size="small"
                icon={<Printer size={16} />}
                onClick={() => handlePrint(record)}
              />
            </Tooltip>
            {canAttachSlip(record) && (
              <Tooltip title="Attach Slip">
                <Button
                  type="text"
                  size="small"
                  icon={<Paperclip size={16} />}
                  onClick={() => handleAttachSlip(record)}
                />
              </Tooltip>
            )}
            {canApproveReject(record) && (
              <Tooltip title="Approve/Reject Payment">
                <Button
                  type="text"
                  size="small"
                  icon={<CheckCircle size={16} />}
                  onClick={() => handleApproveReject(record)}
                />
              </Tooltip>
            )}
            {canParcelize(record) && (
              <Tooltip title="Parcelize Order">
                <Button
                  type="text"
                  size="small"
                  icon={<Package size={16} />}
                  onClick={() => handleParcelize(record)}
                />
              </Tooltip>
            )}
            {canCancel(record) && (
              <Tooltip title="Cancel Order">
                <Button
                  type="text"
                  size="small"
                  icon={<XCircle size={16} />}
                  onClick={() => handleCancel(record)}
                  danger
                />
              </Tooltip>
            )}
            {canConfirmDelivery(record) && (
              <Tooltip title="Confirm Delivery">
                <Button
                  type="text"
                  size="small"
                  icon={<Truck size={16} />}
                  onClick={() => handleConfirmDelivery(record)}
                />
              </Tooltip>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <div>
      {/* Attach Slip Modal */}
      {selectedOrder && (
        <AttachSlipModal
          open={attachSlipModalOpen}
          onClose={() => {
            setAttachSlipModalOpen(false);
            setSelectedOrder(null);
          }}
          onSuccess={handleSlipSuccess}
          order={{
            id: selectedOrder.id,
            qoNumber: selectedOrder.qoNumber,
            buyerName: selectedOrder.buyerName,
            paymentMethod: selectedOrder.paymentMethod,
            totalIncVat: typeof selectedOrder.totalIncVat === 'string' 
              ? parseFloat(selectedOrder.totalIncVat) 
              : selectedOrder.totalIncVat,
            paymentEvidence: selectedOrder.paymentEvidence || null,
          }}
          userId={MOCK_USER_ID}
        />
      )}

      {/* Approve/Reject Payment Modal */}
      {selectedOrder && (
        <ApproveRejectPaymentModal
          open={approveRejectModalOpen}
          onClose={() => {
            setApproveRejectModalOpen(false);
            setSelectedOrder(null);
          }}
          onSuccess={handlePaymentActionSuccess}
            order={{
            id: selectedOrder.id,
            qoNumber: selectedOrder.qoNumber,
            buyerName: selectedOrder.buyerName,
            paymentMethod: selectedOrder.paymentMethod,
            paymentStatus: selectedOrder.paymentStatus,
            totalExVat: typeof selectedOrder.totalExVat === 'string' 
              ? parseFloat(selectedOrder.totalExVat) 
              : selectedOrder.totalExVat,
            totalVat: typeof selectedOrder.totalVat === 'string' 
              ? parseFloat(selectedOrder.totalVat) 
              : selectedOrder.totalVat,
            totalIncVat: typeof selectedOrder.totalIncVat === 'string' 
              ? parseFloat(selectedOrder.totalIncVat) 
              : selectedOrder.totalIncVat,
            paymentEvidence: selectedOrder.paymentEvidence ? {
              evidenceUrl: selectedOrder.paymentEvidence.evidenceUrl,
              paidAt: selectedOrder.paymentEvidence.paidAt,
              transferReference: selectedOrder.paymentEvidence.transferReference,
              bankName: selectedOrder.paymentEvidence.bankName,
              amountPaid: selectedOrder.paymentEvidence.amountPaid,
            } : null,
          }}
          userId={MOCK_USER_ID}
        />
      )}

      {/* Order Items Modal (View all x items) */}
      {selectedOrderForDrawer && (
        <OrderItemsDrawer
          open={itemsDrawerOpen}
          onClose={() => {
            setItemsDrawerOpen(false);
            setSelectedOrderForDrawer(null);
          }}
          orderNumber={selectedOrderForDrawer.qoNumber}
          buyerName={selectedOrderForDrawer.buyerName}
          items={selectedOrderForDrawer.items}
          showVatInclusive={showVatInclusive}
          formatCurrency={formatCurrency}
          productFilter={productFilter}
          orderStatus={selectedOrderForDrawer.status}
          shipmentNo={selectedOrderForDrawer.shipmentNo}
          orderId={selectedOrderForDrawer.id}
        />
      )}

      {/* Parcelization Modal */}
      {selectedOrder && (
        <ParcelizationModal
          open={parcelizationModalOpen}
          onClose={() => {
            setParcelizationModalOpen(false);
            setSelectedOrder(null);
          }}
          onSuccess={() => {
            onRefresh?.();
            setParcelizationModalOpen(false);
            setSelectedOrder(null);
          }}
          order={{
            id: selectedOrder.id,
            qoNumber: selectedOrder.qoNumber,
            status: selectedOrder.status,
            buyerName: selectedOrder.buyerName,
            items: selectedOrder.items.map((item) => ({
              id: item.id,
              productName: item.productName,
              productSku: item.productSku || undefined,
              quantity: typeof item.quantity === 'string' ? parseFloat(item.quantity) : item.quantity,
              unit: item.unit,
            })),
          }}
        />
      )}

      {/* Delivery Proof Modal */}
      {selectedOrder && (
        <DeliveryProofModal
          open={deliveryProofModalOpen}
          onClose={() => {
            setDeliveryProofModalOpen(false);
            setSelectedOrder(null);
          }}
          onSuccess={() => {
            onRefresh?.();
            setDeliveryProofModalOpen(false);
            setSelectedOrder(null);
          }}
          order={{
            id: selectedOrder.id,
            qoNumber: selectedOrder.qoNumber,
            buyerName: selectedOrder.buyerName,
            shipmentNo: selectedOrder.shipmentNo,
          }}
        />
      )}

      <Table
        columns={columns}
        dataSource={tableDataSource}
        rowKey="id"
        loading={loading}
        pagination={false}
        scroll={{ x: 1600 }}
        expandable={
          activeTab === OrderStatus.PENDING
            ? {
                expandedRowRender: (record) => {
                  if (record.isGroup && record.orders) {
                    // Create columns for nested table
                    // Exclude: Payment No, Payment, Payment Status, Status, Actions
                    const nestedColumns = columns
                      .filter((col) => 
                        col.key !== 'paymentNo' && 
                        col.key !== 'payment' && 
                        col.key !== 'paymentStatus' && 
                        col.key !== 'status' && 
                        col.key !== 'actions'
                      )
                      .map((col) => ({
                        ...col,
                        render: col.render,
                      }));
                    
                    // If more than 5 orders, show collapse/expand functionality
                    const hasMoreThan5 = record.orders.length > 5;
                    const isExpanded = expandedPaymentGroups.has(record.paymentNo);
                    const displayOrders = hasMoreThan5 && !isExpanded 
                      ? record.orders.slice(0, 5) 
                      : record.orders;
                    const remainingCount = record.orders.length - 5;
                    
                    return (
                      <div className="p-4 bg-gray-50">
                        <Table
                          columns={nestedColumns}
                          dataSource={displayOrders}
                          rowKey="id"
                          pagination={false}
                          size="small"
                          scroll={{ x: 1200 }}
                        />
                        {hasMoreThan5 && (
                          <div className="mt-3 text-center">
                            <Button
                              type="link"
                              onClick={() => {
                                const newExpanded = new Set(expandedPaymentGroups);
                                if (isExpanded) {
                                  newExpanded.delete(record.paymentNo);
                                } else {
                                  newExpanded.add(record.paymentNo);
                                }
                                setExpandedPaymentGroups(newExpanded);
                              }}
                            >
                              {isExpanded 
                                ? `Show Less (Hide ${remainingCount} orders)`
                                : `Show All (${remainingCount} more orders)`
                              }
                            </Button>
                          </div>
                        )}
                      </div>
                    );
                  }
                  return null;
                },
                rowExpandable: (record) => record.isGroup === true,
              }
            : undefined
        }
      />
      <div className="flex items-center justify-between px-4 py-3 border-t border-border bg-card">
        <span className="text-sm text-muted-foreground">
          Showing {(pagination.current - 1) * pagination.pageSize + 1}-
          {Math.min(pagination.current * pagination.pageSize, pagination.total)} of{' '}
          {pagination.total} orders
        </span>
        <Pagination
          current={pagination.current}
          pageSize={pagination.pageSize}
          total={pagination.total}
          onChange={pagination.onChange}
          showSizeChanger
          pageSizeOptions={['10', '20', '50', '100']}
          showTotal={(total, range) =>
            `${range[0]}-${range[1]} of ${total} orders`
          }
        />
      </div>
    </div>
  );
};

export default OrderTable;
