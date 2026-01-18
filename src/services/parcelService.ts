// Parcelization service for order fulfillment
// In production, this should make API calls to your backend

import { FulfillmentStatus, ShippingRequestType, ShippingRequestStatus } from '@/types/order';

export interface ParcelItem {
  id: string;
  orderItemId: string;
  quantity: number;
  productName: string;
  productSku?: string;
}

export interface Parcel {
  id: string;
  orderId: string;
  parcelNumber: string;
  weight?: number;
  dimensions?: string;
  notes?: string;
  finalized: boolean;
  finalizedAt?: Date;
  items: ParcelItem[];
}

export interface ShippingRequest {
  id: string;
  orderId: string;
  requestType: ShippingRequestType;
  status: ShippingRequestStatus;
  scheduledAt?: Date;
  completedAt?: Date;
  notes?: string;
  parcelIds: string[];
}

export interface OrderItem {
  id: string;
  productName: string;
  productSku?: string;
  quantity: number;
  unit: string;
}

/**
 * Start parcelization for a CONFIRMED order
 * Changes fulfillment status to PARCELIZING
 */
export async function startParcelization(orderId: string, userId: string): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}/start-parcelization`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ userId }),
  // });
  // if (!response.ok) throw new Error('Failed to start parcelization');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Starting parcelization for order ${orderId}`);
      resolve();
    }, 500);
  });
}

/**
 * Get parcels for an order
 */
export async function getOrderParcels(orderId: string): Promise<Parcel[]> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}/parcels`);
  // if (!response.ok) throw new Error('Failed to fetch parcels');
  // return response.json();

  // Mock implementation - return empty array for now
  // In production, this would fetch from the database
  return [];
}

/**
 * Create a new parcel for an order
 */
export async function createParcel(
  orderId: string,
  parcelNumber: string,
  userId: string
): Promise<Parcel> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}/parcels`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ parcelNumber, userId }),
  // });
  // if (!response.ok) throw new Error('Failed to create parcel');
  // return response.json();

  // Mock implementation
  return {
    id: `parcel-${Date.now()}`,
    orderId,
    parcelNumber,
    finalized: false,
    items: [],
  };
}

/**
 * Add item to parcel
 */
export async function addItemToParcel(
  parcelId: string,
  orderItemId: string,
  quantity: number
): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/parcels/${parcelId}/items`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ orderItemId, quantity }),
  // });
  // if (!response.ok) throw new Error('Failed to add item to parcel');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Adding ${quantity} of item ${orderItemId} to parcel ${parcelId}`);
      resolve();
    }, 300);
  });
}

/**
 * Update parcel item quantity
 */
export async function updateParcelItem(
  parcelItemId: string,
  quantity: number
): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/parcel-items/${parcelItemId}`, {
  //   method: 'PATCH',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ quantity }),
  // });
  // if (!response.ok) throw new Error('Failed to update parcel item');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Updating parcel item ${parcelItemId} quantity to ${quantity}`);
      resolve();
    }, 300);
  });
}

/**
 * Remove item from parcel
 */
export async function removeItemFromParcel(parcelItemId: string): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/parcel-items/${parcelItemId}`, {
  //   method: 'DELETE',
  // });
  // if (!response.ok) throw new Error('Failed to remove item from parcel');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Removing parcel item ${parcelItemId}`);
      resolve();
    }, 300);
  });
}

/**
 * Finalize a parcel
 */
export async function finalizeParcel(
  parcelId: string,
  weight?: number,
  dimensions?: string,
  notes?: string,
  userId?: string
): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/parcels/${parcelId}/finalize`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ weight, dimensions, notes, userId }),
  // });
  // if (!response.ok) throw new Error('Failed to finalize parcel');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Finalizing parcel ${parcelId}`);
      resolve();
    }, 500);
  });
}

/**
 * Check if all items are allocated and finalize order fulfillment
 * Changes fulfillment status to READY_TO_SHIP if all items allocated
 */
export async function checkAndFinalizeFulfillment(orderId: string): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}/finalize-fulfillment`, {
  //   method: 'POST',
  // });
  // if (!response.ok) throw new Error('Failed to finalize fulfillment');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      console.log(`Checking fulfillment for order ${orderId}`);
      resolve();
    }, 500);
  });
}

/**
 * Create shipping request (PICKUP or DROPOFF)
 */
export async function createShippingRequest(
  orderId: string,
  requestType: ShippingRequestType,
  parcelIds: string[],
  scheduledAt?: Date,
  notes?: string,
  userId?: string
): Promise<ShippingRequest> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/orders/${orderId}/shipping-requests`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ requestType, parcelIds, scheduledAt, notes, userId }),
  // });
  // if (!response.ok) throw new Error('Failed to create shipping request');
  // return response.json();

  // Mock implementation
  return {
    id: `shipping-request-${Date.now()}`,
    orderId,
    requestType,
    status: ShippingRequestStatus.PENDING,
    scheduledAt,
    notes,
    parcelIds,
  };
}

/**
 * Validate parcel allocation
 * Returns true if sum of quantities per order item across all parcels <= ordered quantity
 */
export function validateParcelAllocation(
  orderItems: OrderItem[],
  parcels: Parcel[]
): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  orderItems.forEach((orderItem) => {
    const totalAllocated = parcels.reduce((sum, parcel) => {
      const parcelItem = parcel.items.find((item) => item.orderItemId === orderItem.id);
      return sum + (parcelItem?.quantity || 0);
    }, 0);

    if (totalAllocated > orderItem.quantity) {
      errors.push(
        `${orderItem.productName}: Allocated ${totalAllocated} but only ${orderItem.quantity} ordered`
      );
    }
  });

  return {
    valid: errors.length === 0,
    errors,
  };
}
