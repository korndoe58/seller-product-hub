// Note: This service should be used on the backend/API layer
// For frontend, use API calls instead of direct Prisma access
import { OrderStatus, PaymentMethod, MembershipStatus, PaymentStatus } from '@/types/order';
import { getUserAccessibleBranches } from './orgService';
import { getMockOrders } from '@/data/mockOrdersStore';

export interface OrderFilters {
  dateFrom?: Date;
  dateTo?: Date;
  qoNumber?: string;
  buyerName?: string;
  productName?: string;
  productSku?: string;
  productId?: string; // Selected product ID for filtering
  branchId?: string;
  paymentMethod?: PaymentMethod;
  status?: OrderStatus;
}

export interface OrderListParams {
  userId: string;
  tab?: 'all' | OrderStatus;
  filters?: OrderFilters;
  page?: number;
  pageSize?: number;
  sortBy?: 'createdAt' | 'totalIncVat' | 'status';
  sortOrder?: 'asc' | 'desc';
}

export interface OrderListResult {
  orders: any[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  tabCounts: Record<string, number>;
}

/**
 * Get orders with permission checks and filters
 * Only returns orders from branches the user has access to
 * 
 * NOTE: This is a frontend service. In production, this should make an API call to your backend.
 * The backend should use Prisma to query the database.
 */
export async function getOrders(params: OrderListParams): Promise<OrderListResult> {
  try {
    const {
      userId,
      tab = 'all',
      filters = {},
      page = 1,
      pageSize = 20,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = params;

    // Get mock orders
    const allOrders = getMockOrders();
    if (!allOrders || allOrders.length === 0) {
      return {
        orders: [],
        total: 0,
        page,
        pageSize,
        totalPages: 0,
    tabCounts: {
      all: 0,
      [OrderStatus.DRAFT]: 0,
      [OrderStatus.PENDING]: 0,
      [OrderStatus.CONFIRMED]: 0,
      [OrderStatus.SHIPPED]: 0,
      [OrderStatus.DELIVERED]: 0,
      [OrderStatus.CANCELLED]: 0,
      [OrderStatus.REFUNDED]: 0,
    },
      };
    }

    // TODO: Replace with API call to backend
    // Example: 
    // const queryParams = new URLSearchParams({
    //   userId,
    //   tab: tab === 'all' ? 'all' : tab,
    //   page: page.toString(),
    //   pageSize: pageSize.toString(),
    //   sortBy,
    //   sortOrder,
    //   ...(filters.dateFrom && { dateFrom: filters.dateFrom.toISOString() }),
    //   ...(filters.dateTo && { dateTo: filters.dateTo.toISOString() }),
    //   ...(filters.qoNumber && { qoNumber: filters.qoNumber }),
    //   ...(filters.buyerName && { buyerName: filters.buyerName }),
    //   ...(filters.productName && { productName: filters.productName }),
    //   ...(filters.branchId && { branchId: filters.branchId }),
    //   ...(filters.paymentMethod && { paymentMethod: filters.paymentMethod }),
    //   ...(filters.status && { status: filters.status }),
    // });
    // const response = await fetch(`/api/orders?${queryParams}`);
    // if (!response.ok) throw new Error('Failed to fetch orders');
    // return response.json();

    // Mock data implementation for frontend testing
    let filteredOrders = [...allOrders];

  // Apply tab filter (status)
  if (tab !== 'all') {
    if (tab === OrderStatus.REFUNDED) {
      // For REFUNDED tab, show orders with REFUNDED status OR REFUNDED payment status
      filteredOrders = filteredOrders.filter((order) => 
        order.status === OrderStatus.REFUNDED || order.paymentStatus === PaymentStatus.REFUNDED
      );
    } else {
      filteredOrders = filteredOrders.filter((order) => order.status === tab);
    }
    
    // For SHIPPED status, only show orders that have a shipment number
    // and Payment Status = VERIFIED
    // (i.e., orders that were shipped via shipment creation with verified payment)
    if (tab === OrderStatus.SHIPPED) {
      filteredOrders = filteredOrders.filter((order) => 
        order.shipmentNo != null && 
        order.shipmentNo !== '' &&
        order.paymentStatus === PaymentStatus.VERIFIED
      );
    }
    
    // For DELIVERED status, only show orders that have a shipment number
    // (i.e., orders that were successfully shipped from SHIPPED status)
    if (tab === OrderStatus.DELIVERED) {
      filteredOrders = filteredOrders.filter((order) => order.shipmentNo != null && order.shipmentNo !== '');
    }
    
    // For CONFIRMED status, only show orders with Payment Status = VERIFIED
    // (i.e., only verified payments can be in CONFIRMED status)
    if (tab === OrderStatus.CONFIRMED) {
      filteredOrders = filteredOrders.filter((order) => order.paymentStatus === PaymentStatus.VERIFIED);
    }
    
    // For PENDING status, only show orders that have a Payment No (transferReference)
    if (tab === OrderStatus.PENDING) {
      filteredOrders = filteredOrders.filter((order) => 
        order.paymentEvidence?.transferReference != null && 
        order.paymentEvidence.transferReference !== ''
      );
    }
  }

  // Apply date range filter
  if (filters.dateFrom) {
    try {
      const startDate = new Date(filters.dateFrom);
      if (!isNaN(startDate.getTime())) {
        startDate.setHours(0, 0, 0, 0);
        filteredOrders = filteredOrders.filter(
          (order) => {
            try {
              const orderDate = new Date(order.createdAt);
              if (isNaN(orderDate.getTime())) return false;
              orderDate.setHours(0, 0, 0, 0);
              return orderDate >= startDate;
            } catch {
              return false;
            }
          }
        );
      }
    } catch (error) {
      console.warn('Invalid dateFrom filter:', error);
    }
  }
  if (filters.dateTo) {
    try {
      const endDate = new Date(filters.dateTo);
      if (!isNaN(endDate.getTime())) {
        endDate.setHours(23, 59, 59, 999);
        filteredOrders = filteredOrders.filter(
          (order) => {
            try {
              const orderDate = new Date(order.createdAt);
              if (isNaN(orderDate.getTime())) return false;
              return orderDate <= endDate;
            } catch {
              return false;
            }
          }
        );
      }
    } catch (error) {
      console.warn('Invalid dateTo filter:', error);
    }
  }

  // Apply QO number filter
  if (filters.qoNumber) {
    const searchTerm = filters.qoNumber.trim().toLowerCase();
    filteredOrders = filteredOrders.filter((order) =>
      order.qoNumber.toLowerCase().includes(searchTerm)
    );
  }

  // Apply buyer name filter
  if (filters.buyerName) {
    const searchTerm = filters.buyerName.trim().toLowerCase();
    filteredOrders = filteredOrders.filter((order) =>
      order.buyerName.toLowerCase().includes(searchTerm)
    );
  }

  // Apply product filter (by SKU, name, or selected product ID)
  if (filters.productId || filters.productSku || filters.productName) {
    filteredOrders = filteredOrders.filter((order) => {
      // If productId is specified, match by exact product ID
      if (filters.productId) {
        return order.items.some((item) => item.id === filters.productId);
      }
      // If productSku is specified, match by SKU (preferred)
      if (filters.productSku) {
        const searchTerm = filters.productSku.trim().toLowerCase();
        return order.items.some((item) => 
          item.productSku?.toLowerCase().includes(searchTerm)
        );
      }
      // Fallback to product name match
      if (filters.productName) {
        const searchTerm = filters.productName.trim().toLowerCase();
        return order.items.some((item) => 
          item.productName.toLowerCase().includes(searchTerm)
        );
      }
      return false;
    });
  }

  // Apply branch filter
  if (filters.branchId) {
    filteredOrders = filteredOrders.filter(
      (order) => order.sellerBranch.id === filters.branchId
    );
  }

  // Apply payment method filter
  if (filters.paymentMethod) {
    filteredOrders = filteredOrders.filter(
      (order) => order.paymentMethod === filters.paymentMethod
    );
  }

  // Apply status filter (additional to tab)
  if (filters.status) {
    filteredOrders = filteredOrders.filter((order) => order.status === filters.status);
  }

  // Calculate tab counts (before applying tab filter, but after other filters)
  // We need to apply all filters except the tab filter to get accurate counts
  let ordersForCounts = [...allOrders];
  
  // Apply all filters except tab filter for counts
  if (filters.dateFrom) {
    try {
      const startDate = new Date(filters.dateFrom);
      if (!isNaN(startDate.getTime())) {
        startDate.setHours(0, 0, 0, 0);
        ordersForCounts = ordersForCounts.filter((order) => {
          try {
            const orderDate = new Date(order.createdAt);
            if (isNaN(orderDate.getTime())) return false;
            orderDate.setHours(0, 0, 0, 0);
            return orderDate >= startDate;
          } catch {
            return false;
          }
        });
      }
    } catch (error) {
      console.warn('Invalid dateFrom filter for counts:', error);
    }
  }
  if (filters.dateTo) {
    try {
      const endDate = new Date(filters.dateTo);
      if (!isNaN(endDate.getTime())) {
        endDate.setHours(23, 59, 59, 999);
        ordersForCounts = ordersForCounts.filter((order) => {
          try {
            const orderDate = new Date(order.createdAt);
            if (isNaN(orderDate.getTime())) return false;
            return orderDate <= endDate;
          } catch {
            return false;
          }
        });
      }
    } catch (error) {
      console.warn('Invalid dateTo filter for counts:', error);
    }
  }
  if (filters.qoNumber) {
    const searchTerm = filters.qoNumber.trim().toLowerCase();
    ordersForCounts = ordersForCounts.filter((order) =>
      order.qoNumber.toLowerCase().includes(searchTerm)
    );
  }
  if (filters.buyerName) {
    const searchTerm = filters.buyerName.trim().toLowerCase();
    ordersForCounts = ordersForCounts.filter((order) =>
      order.buyerName.toLowerCase().includes(searchTerm)
    );
  }
  // Apply product filter for counts
  if (filters.productId || filters.productSku || filters.productName) {
    ordersForCounts = ordersForCounts.filter((order) => {
      if (filters.productId) {
        return order.items.some((item) => item.id === filters.productId);
      }
      if (filters.productSku) {
        const searchTerm = filters.productSku.trim().toLowerCase();
        return order.items.some((item) => 
          item.productSku?.toLowerCase().includes(searchTerm)
        );
      }
      if (filters.productName) {
        const searchTerm = filters.productName.trim().toLowerCase();
        return order.items.some((item) => 
          item.productName.toLowerCase().includes(searchTerm)
        );
      }
      return false;
    });
  }
  if (filters.branchId) {
    ordersForCounts = ordersForCounts.filter(
      (order) => order.sellerBranch.id === filters.branchId
    );
  }
  if (filters.paymentMethod) {
    ordersForCounts = ordersForCounts.filter(
      (order) => order.paymentMethod === filters.paymentMethod
    );
  }
  if (filters.status) {
    ordersForCounts = ordersForCounts.filter((order) => order.status === filters.status);
  }

  const tabCounts: Record<string, number> = {
    all: ordersForCounts.length,
    [OrderStatus.DRAFT]: ordersForCounts.filter((o) => o.status === OrderStatus.DRAFT).length,
    [OrderStatus.PENDING]: ordersForCounts.filter((o) => 
      o.status === OrderStatus.PENDING && 
      o.paymentEvidence?.transferReference != null && 
      o.paymentEvidence.transferReference !== ''
    ).length,
    [OrderStatus.CONFIRMED]: ordersForCounts.filter((o) => 
      o.status === OrderStatus.CONFIRMED && o.paymentStatus === PaymentStatus.VERIFIED
    ).length,
    [OrderStatus.SHIPPED]: ordersForCounts.filter((o) => 
      o.status === OrderStatus.SHIPPED && 
      o.shipmentNo != null && 
      o.shipmentNo !== '' &&
      o.paymentStatus === PaymentStatus.VERIFIED
    ).length,
    [OrderStatus.DELIVERED]: ordersForCounts.filter((o) => 
      o.status === OrderStatus.DELIVERED && o.shipmentNo != null && o.shipmentNo !== ''
    ).length,
    [OrderStatus.CANCELLED]: ordersForCounts.filter((o) => o.status === OrderStatus.CANCELLED).length,
    [OrderStatus.REFUNDED]: ordersForCounts.filter((o) => 
      o.status === OrderStatus.REFUNDED || o.paymentStatus === PaymentStatus.REFUNDED
    ).length,
  };

  // Apply sorting
  filteredOrders.sort((a, b) => {
    let aValue: any;
    let bValue: any;

    if (sortBy === 'createdAt') {
      aValue = new Date(a.createdAt).getTime();
      bValue = new Date(b.createdAt).getTime();
    } else if (sortBy === 'totalIncVat') {
      aValue = a.totalIncVat;
      bValue = b.totalIncVat;
    } else if (sortBy === 'status') {
      aValue = a.status;
      bValue = b.status;
    } else {
      return 0;
    }

    if (sortOrder === 'asc') {
      return aValue > bValue ? 1 : -1;
    } else {
      return aValue < bValue ? 1 : -1;
    }
  });

  // Apply pagination
  const total = filteredOrders.length;
  const skip = (page - 1) * pageSize;
  const paginatedOrders = filteredOrders.slice(skip, skip + pageSize);

    return {
      orders: paginatedOrders as any[],
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
      tabCounts,
    };
  } catch (error) {
    console.error('Error fetching orders:', error);
    throw new Error('Failed to fetch orders. Please try again.');
  }
}

/**
 * Get single order with permission check
 * NOTE: This should be an API call in production
 */
export async function getOrderById(orderId: string, userId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}?userId=${userId}`);
  // if (!response.ok) throw new Error('Order not found or access denied');
  // return response.json();
  
  throw new Error('Order not found or access denied');
}

/**
 * Check if user can access an order
 * NOTE: This should be an API call in production
 */
export async function canUserAccessOrder(orderId: string, userId: string): Promise<boolean> {
  try {
    await getOrderById(orderId, userId);
    return true;
  } catch {
    return false;
  }
}
