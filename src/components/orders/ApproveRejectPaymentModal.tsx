import React, { useState } from 'react';
import { Modal, Form, Input, Select, Button, Image, message, Space } from 'antd';
import { CheckCircle, XCircle, Download, ZoomIn } from 'lucide-react';
import { approvePayment, rejectPayment, ApproveRejectParams, paymentMethodRequiresSlip } from '@/services/paymentService';
import { PaymentStatus, RejectReason } from '@/types/order';

const { TextArea } = Input;

interface ApproveRejectPaymentModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  order: {
    id: string;
    qoNumber: string;
    buyerName: string;
    paymentMethod: string;
    paymentStatus: PaymentStatus;
    totalExVat: number;
    totalVat: number;
    totalIncVat: number;
    paymentEvidence?: {
      evidenceUrl: string;
      paidAt?: Date | string;
      transferReference?: string;
      bankName?: string;
      amountPaid?: number;
    } | null;
  };
  userId: string;
}

const ApproveRejectPaymentModal: React.FC<ApproveRejectPaymentModalProps> = ({
  open,
  onClose,
  onSuccess,
  order,
  userId,
}) => {
  const [form] = Form.useForm();
  const [action, setAction] = useState<'approve' | 'reject' | null>(null);
  const [processing, setProcessing] = useState(false);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [showSlipPreview, setShowSlipPreview] = useState(false);

  const handleAction = async (actionType: 'approve' | 'reject') => {
    try {
      const values = await form.validateFields();
      setProcessing(true);

      const params: ApproveRejectParams = {
        orderId: order.id,
        action: actionType,
        remarks: values.remarks,
        rejectReason: actionType === 'reject' ? values.rejectReason : undefined,
        userId,
      };

      if (actionType === 'approve') {
        await approvePayment(params);
        message.success('Payment approved successfully. Order status updated to CONFIRMED.');
      } else {
        await rejectPayment(params);
        message.success('Payment rejected');
      }

      form.resetFields();
      setAction(null);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Action error:', error);
      message.error(error.message || `Failed to ${actionType} payment`);
    } finally {
      setProcessing(false);
    }
  };

  const handleDownload = () => {
    if (order.paymentEvidence?.evidenceUrl) {
      const link = document.createElement('a');
      link.href = order.paymentEvidence.evidenceUrl;
      link.download = `payment-slip-${order.qoNumber}.${order.paymentEvidence.evidenceUrl.includes('pdf') ? 'pdf' : 'jpg'}`;
      link.click();
    }
  };

  const rejectReasonOptions = [
    { label: 'Insufficient Amount', value: RejectReason.INSUFFICIENT_AMOUNT },
    { label: 'Invalid Reference', value: RejectReason.INVALID_REFERENCE },
    { label: 'Slip Not Legible', value: RejectReason.SLIP_NOT_LEGIBLE },
    { label: 'Wrong Account', value: RejectReason.WRONG_ACCOUNT },
    { label: 'Other', value: RejectReason.OTHER },
  ];

  const formatCurrency = (amount: number) => {
    return `฿${amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  };

  return (
    <>
      <Modal
        title="Review Payment"
        open={open}
        onCancel={() => {
          onClose();
          setAction(null);
          form.resetFields();
        }}
        width={700}
        footer={null}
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
          <div className="space-y-6">
          {/* Order Info */}
          <div className="bg-muted p-4 rounded-lg">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <span className="text-muted-foreground">QO Number:</span>
                <span className="ml-2 font-medium">{order.qoNumber}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Buyer:</span>
                <span className="ml-2 font-medium">{order.buyerName}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Payment Method:</span>
                <span className="ml-2 font-medium">{order.paymentMethod.replace('_', ' ')}</span>
              </div>
              <div>
                <span className="text-muted-foreground">Status:</span>
                <span className="ml-2 font-medium">{order.paymentStatus}</span>
              </div>
            </div>
          </div>

          {/* Payment Slip Preview */}
          {order.paymentEvidence && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">Payment Slip</label>
                <Space>
                  <Button
                    size="small"
                    icon={<ZoomIn size={14} />}
                    onClick={() => setShowSlipPreview(true)}
                  >
                    View Full Size
                  </Button>
                  <Button
                    size="small"
                    icon={<Download size={14} />}
                    onClick={handleDownload}
                  >
                    Download
                  </Button>
                </Space>
              </div>
              <div 
                className="border border-border rounded-lg p-4 bg-background cursor-pointer hover:bg-muted/50 transition-colors"
                onClick={() => setShowSlipPreview(true)}
              >
                <Image
                  src={order.paymentEvidence.evidenceUrl}
                  alt="Payment slip"
                  className="max-w-full rounded"
                  preview={false}
                />
                <p className="text-xs text-muted-foreground mt-2 text-center">
                  Click to view full size
                </p>
              </div>
            </div>
          )}

          {!order.paymentEvidence && paymentMethodRequiresSlip(order.paymentMethod) && (
            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
              <p className="text-sm text-yellow-800">
                ⚠️ No payment slip attached. Please request the customer to upload a payment slip before approving.
              </p>
            </div>
          )}

          {/* Payment Details */}
          {order.paymentEvidence && (
            <div className="border border-border rounded-lg p-4">
              <h4 className="font-medium mb-3">Payment Details</h4>
              <div className="grid grid-cols-2 gap-3 text-sm">
                {order.paymentEvidence.paidAt && (
                  <div>
                    <span className="text-muted-foreground">Paid Date:</span>
                    <span className="ml-2">
                      {new Date(order.paymentEvidence.paidAt).toLocaleDateString('en-GB')}
                    </span>
                  </div>
                )}
                {order.paymentEvidence.transferReference && (
                  <div>
                    <span className="text-muted-foreground">Reference:</span>
                    <span className="ml-2">{order.paymentEvidence.transferReference}</span>
                  </div>
                )}
                {order.paymentEvidence.bankName && (
                  <div>
                    <span className="text-muted-foreground">Bank:</span>
                    <span className="ml-2">{order.paymentEvidence.bankName}</span>
                  </div>
                )}
                {order.paymentEvidence.amountPaid && (
                  <div>
                    <span className="text-muted-foreground">Amount Paid:</span>
                    <span className="ml-2 font-medium">
                      {formatCurrency(order.paymentEvidence.amountPaid)}
                    </span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Order Totals */}
          <div className="border border-border rounded-lg p-4">
            <h4 className="font-medium mb-3">Order Totals</h4>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Total Ex VAT:</span>
                <span className="font-medium">{formatCurrency(order.totalExVat)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">VAT (7%):</span>
                <span className="font-medium">{formatCurrency(order.totalVat)}</span>
              </div>
              <div className="flex justify-between border-t border-border pt-2">
                <span className="font-medium">Total Inc VAT:</span>
                <span className="font-bold text-lg">{formatCurrency(order.totalIncVat)}</span>
              </div>
            </div>
          </div>

          {/* Action Form */}
          {action && (
            <Form form={form} layout="vertical">
              {action === 'reject' && (
                <Form.Item
                  label="Reject Reason"
                  name="rejectReason"
                  rules={[{ required: true, message: 'Please select a reject reason' }]}
                >
                  <Select placeholder="Select reason" options={rejectReasonOptions} />
                </Form.Item>
              )}

              <Form.Item
                label={action === 'approve' ? 'Remarks (Optional)' : 'Remarks (Required)'}
                name="remarks"
                rules={
                  action === 'reject'
                    ? [{ required: true, message: 'Please provide remarks for rejection' }]
                    : []
                }
              >
                <TextArea
                  rows={4}
                  placeholder={
                    action === 'approve'
                      ? 'Add any remarks about this approval...'
                      : 'Explain why this payment is being rejected...'
                  }
                />
              </Form.Item>
            </Form>
          )}
          </div>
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
          {!action ? (
            <div className="flex gap-3 justify-end">
              <Button
                type="default"
                danger
                icon={<XCircle size={16} />}
                onClick={() => setAction('reject')}
                size="large"
                disabled={!order.paymentEvidence && paymentMethodRequiresSlip(order.paymentMethod)}
              >
                Reject Payment
              </Button>
              <Button
                type="primary"
                icon={<CheckCircle size={16} />}
                onClick={() => setAction('approve')}
                size="large"
                disabled={!order.paymentEvidence && paymentMethodRequiresSlip(order.paymentMethod)}
              >
                Approve Payment
              </Button>
            </div>
          ) : (
            <div className="flex gap-3 justify-end">
              <Button
                onClick={() => {
                  setAction(null);
                  form.resetFields();
                }}
                disabled={processing}
              >
                Cancel
              </Button>
              <Button
                type={action === 'approve' ? 'primary' : 'default'}
                danger={action === 'reject'}
                icon={action === 'approve' ? <CheckCircle size={16} /> : <XCircle size={16} />}
                onClick={() => handleAction(action)}
                loading={processing}
              >
                {action === 'approve' ? 'Confirm Approval' : 'Confirm Rejection'}
              </Button>
            </div>
          )}
        </div>
      </Modal>

      {/* Image Preview Modal */}
      {showSlipPreview && order.paymentEvidence && (
        <Modal
          open={showSlipPreview}
          onCancel={() => setShowSlipPreview(false)}
          footer={null}
          width={900}
          centered
          title="Payment Slip - Full View"
        >
          <div className="space-y-4">
            <Image 
              src={order.paymentEvidence.evidenceUrl} 
              alt="Payment slip preview" 
              className="w-full"
              preview={{
                mask: 'Click to zoom',
              }}
            />
            <div className="flex justify-end gap-2">
              <Button icon={<Download size={16} />} onClick={handleDownload}>
                Download
              </Button>
              <Button onClick={() => setShowSlipPreview(false)}>Close</Button>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
};

export default ApproveRejectPaymentModal;
