// Payment service functions
// NOTE: In production, these should be API calls to backend

import { PaymentStatus, RejectReason, OrderStatus } from '@/types/order';
import { updateOrderPaymentStatus, updateOrderStatus, addPaymentEvidence } from '@/data/mockOrdersStore';

export interface PaymentEvidence {
  id: string;
  orderId: string;
  evidenceUrl: string;
  mimeType: string;
  fileSize: number;
  version: number;
  paidAt?: Date | string;
  transferReference?: string;
  bankName?: string;
  amountPaid?: number;
  uploadedBy: string;
  uploadedAt: Date | string;
  replacedBy?: string;
  replacedAt?: Date | string;
}

export interface AttachSlipParams {
  orderId: string;
  file: File;
  paidAt?: Date;
  transferReference?: string;
  bankName?: string;
  amountPaid?: number;
  userId: string;
}

export interface ApproveRejectParams {
  orderId: string;
  action: 'approve' | 'reject';
  remarks?: string;
  rejectReason?: RejectReason;
  userId: string;
}

/**
 * Check if payment method requires slip
 */
export function paymentMethodRequiresSlip(method: string): boolean {
  const methodsRequiringSlip = ['BANK_TRANSFER', 'CASH'];
  return methodsRequiringSlip.includes(method);
}

/**
 * Upload payment slip
 * NOTE: In production, this should upload to storage (S3, etc.) and create PaymentEvidence record
 */
export async function attachSlip(params: AttachSlipParams): Promise<PaymentEvidence> {
  // TODO: Replace with API call
  // const formData = new FormData();
  // formData.append('file', params.file);
  // formData.append('orderId', params.orderId);
  // formData.append('paidAt', params.paidAt?.toISOString() || '');
  // formData.append('transferReference', params.transferReference || '');
  // formData.append('bankName', params.bankName || '');
  // formData.append('amountPaid', params.amountPaid?.toString() || '');
  // 
  // const response = await fetch('/api/payments/attach-slip', {
  //   method: 'POST',
  //   body: formData,
  // });
  // if (!response.ok) throw new Error('Failed to upload slip');
  // return response.json();

  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      const evidence = {
        id: `evidence-${Date.now()}`,
        evidenceUrl: URL.createObjectURL(params.file),
        version: 1,
        uploadedAt: new Date(),
        paidAt: params.paidAt,
        transferReference: params.transferReference,
        bankName: params.bankName,
        amountPaid: params.amountPaid,
      };
      
      // Update order in store
      addPaymentEvidence(params.orderId, evidence);
      
      resolve({
        id: evidence.id,
        orderId: params.orderId,
        evidenceUrl: evidence.evidenceUrl,
        mimeType: params.file.type,
        fileSize: params.file.size,
        version: evidence.version,
        paidAt: evidence.paidAt,
        transferReference: evidence.transferReference,
        bankName: evidence.bankName,
        amountPaid: evidence.amountPaid,
        uploadedBy: params.userId,
        uploadedAt: evidence.uploadedAt,
      });
    }, 500);
  });
}

/**
 * Approve payment
 * NOTE: In production, this should be an API call
 */
export async function approvePayment(params: ApproveRejectParams): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/payments/${params.orderId}/approve`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     remarks: params.remarks,
  //     userId: params.userId,
  //   }),
  // });
  // if (!response.ok) throw new Error('Failed to approve payment');
  
  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      // Update order payment status in store
      updateOrderPaymentStatus(params.orderId, PaymentStatus.VERIFIED);
      // Update order status to CONFIRMED when payment is approved
      updateOrderStatus(params.orderId, OrderStatus.CONFIRMED);
      resolve();
    }, 500);
  });
}

/**
 * Reject payment
 * NOTE: In production, this should be an API call
 */
export async function rejectPayment(params: ApproveRejectParams): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/payments/${params.orderId}/reject`, {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({
  //     rejectReason: params.rejectReason,
  //     remarks: params.remarks,
  //     userId: params.userId,
  //   }),
  // });
  // if (!response.ok) throw new Error('Failed to reject payment');
  
  // Mock implementation
  return new Promise((resolve) => {
    setTimeout(() => {
      // Update order payment status in store
      updateOrderPaymentStatus(params.orderId, PaymentStatus.REJECTED);
      resolve();
    }, 500);
  });
}

/**
 * Get payment evidence for an order
 * NOTE: In production, this should be an API call
 */
export async function getPaymentEvidence(orderId: string): Promise<PaymentEvidence | null> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/payments/${orderId}/evidence`);
  // if (!response.ok) return null;
  // return response.json();
  
  return null;
}

/**
 * Remove payment slip
 * NOTE: In production, this should be an API call (admin/finance only)
 */
export async function removeSlip(orderId: string, userId: string, reason: string): Promise<void> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/payments/${orderId}/remove-slip`, {
  //   method: 'DELETE',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ userId, reason }),
  // });
  // if (!response.ok) throw new Error('Failed to remove slip');
  
  return Promise.resolve();
}
