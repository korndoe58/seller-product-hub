// Simple in-memory store for mock orders
// In production, this would be replaced with API calls

import { mockOrders, MockOrder } from './mockOrders';
import { PaymentStatus, OrderStatus } from '@/types/order';

let ordersStore: MockOrder[] = [...mockOrders];

export function getMockOrders(): MockOrder[] {
  return [...ordersStore];
}

export function updateOrderPaymentStatus(
  orderId: string,
  paymentStatus: PaymentStatus,
  paymentEvidence?: MockOrder['paymentEvidence']
) {
  const orderIndex = ordersStore.findIndex((o) => o.id === orderId);
  if (orderIndex !== -1) {
    ordersStore[orderIndex] = {
      ...ordersStore[orderIndex],
      paymentStatus,
      paymentEvidence: paymentEvidence || ordersStore[orderIndex].paymentEvidence,
    };
  }
}

export function updateOrderStatus(orderId: string, orderStatus: OrderStatus) {
  const orderIndex = ordersStore.findIndex((o) => o.id === orderId);
  if (orderIndex !== -1) {
    ordersStore[orderIndex] = {
      ...ordersStore[orderIndex],
      status: orderStatus,
    };
  }
}

export function updateOrderShipment(
  orderId: string,
  shipmentNo: string,
  orderStatus: OrderStatus = OrderStatus.SHIPPED
) {
  const orderIndex = ordersStore.findIndex((o) => o.id === orderId);
  if (orderIndex !== -1) {
    ordersStore[orderIndex] = {
      ...ordersStore[orderIndex],
      status: orderStatus,
      shipmentNo: shipmentNo,
    };
  }
}

export function addPaymentEvidence(
  orderId: string,
  evidence: MockOrder['paymentEvidence']
) {
  const orderIndex = ordersStore.findIndex((o) => o.id === orderId);
  if (orderIndex !== -1) {
    ordersStore[orderIndex] = {
      ...ordersStore[orderIndex],
      paymentStatus: PaymentStatus.SUBMITTED,
      paymentEvidence: evidence,
    };
  }
}

export function resetMockOrders() {
  ordersStore = [...mockOrders];
}
