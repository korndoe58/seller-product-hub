import React, { useState } from 'react';
import { Modal, Upload, Form, Input, DatePicker, InputNumber, Button, message, Image, Space } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import type { UploadFile } from 'antd';
import { attachSlip, AttachSlipParams } from '@/services/paymentService';
import { PaymentMethod } from '@/types/order';
import dayjs from 'dayjs';

const { TextArea } = Input;

interface AttachSlipModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  order: {
    id: string;
    qoNumber: string;
    buyerName: string;
    paymentMethod: PaymentMethod;
    totalIncVat: number;
    paymentEvidence?: {
      evidenceUrl: string;
      version: number;
    } | null;
  };
  userId: string;
}

const AttachSlipModal: React.FC<AttachSlipModalProps> = ({
  open,
  onClose,
  onSuccess,
  order,
  userId,
}) => {
  const [form] = Form.useForm();
  const [fileList, setFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<string | null>(null);

  const handleFileChange = (info: any) => {
    const { fileList: newFileList } = info;
    setFileList(newFileList.slice(-1)); // Only allow one file

    // Show preview for images
    if (newFileList.length > 0 && newFileList[0].originFileObj) {
      const file = newFileList[0].originFileObj;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewImage(e.target?.result as string);
        };
        reader.readAsDataURL(file);
      } else {
        setPreviewImage(null);
      }
    } else {
      setPreviewImage(null);
    }
  };

  const beforeUpload = (file: File) => {
    const isValidType = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'].includes(
      file.type
    );
    if (!isValidType) {
      message.error('Only JPG, PNG, and PDF files are allowed!');
      return Upload.LIST_IGNORE;
    }

    const isLt10M = file.size / 1024 / 1024 < 10;
    if (!isLt10M) {
      message.error('File must be smaller than 10MB!');
      return Upload.LIST_IGNORE;
    }

    return false; // Prevent auto upload
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      
      if (fileList.length === 0) {
        message.error('Please upload a payment slip');
        return;
      }

      setUploading(true);

      const file = fileList[0].originFileObj as File;
      const params: AttachSlipParams = {
        orderId: order.id,
        file,
        paidAt: values.paidAt ? values.paidAt.toDate() : undefined,
        transferReference: values.transferReference,
        bankName: values.bankName,
        amountPaid: values.amountPaid,
        userId,
      };

      await attachSlip(params);
      
      message.success('Payment slip uploaded successfully');
      form.resetFields();
      setFileList([]);
      setPreviewImage(null);
      onSuccess();
      onClose();
    } catch (error: any) {
      console.error('Upload error:', error);
      message.error(error.message || 'Failed to upload payment slip');
    } finally {
      setUploading(false);
    }
  };

  const handleRemove = () => {
    setFileList([]);
    setPreviewImage(null);
  };

  const isReplaceMode = !!order.paymentEvidence;

  return (
    <Modal
      title={isReplaceMode ? 'Replace Payment Slip' : 'Attach Payment Slip'}
      open={open}
      onCancel={onClose}
      width={600}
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
        <div className="space-y-4">
        {/* Order Info */}
        <div className="bg-muted p-4 rounded-lg">
          <div className="grid grid-cols-2 gap-2 text-sm">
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
              <span className="text-muted-foreground">Amount:</span>
              <span className="ml-2 font-medium">
                ฿{order.totalIncVat.toLocaleString('en-US', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>
        </div>

        {isReplaceMode && (
          <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
            <p className="text-sm text-yellow-800">
              A payment slip already exists (version {order.paymentEvidence.version}). 
              Uploading a new file will create a new version while keeping the previous one for audit.
            </p>
          </div>
        )}

        <Form form={form} layout="vertical">
          {/* File Upload */}
          <Form.Item
            label="Payment Slip"
            required
            rules={[{ required: true, message: 'Please upload a payment slip' }]}
          >
            <Upload
              fileList={fileList}
              onChange={handleFileChange}
              beforeUpload={beforeUpload}
              maxCount={1}
              onRemove={handleRemove}
              accept="image/jpeg,image/jpg,image/png,application/pdf"
              listType="text"
            >
              <Button icon={<UploadOutlined />}>Select File</Button>
            </Upload>
            <p className="text-xs text-muted-foreground mt-2">
              JPG, PNG, or PDF (max 10MB)
            </p>
            {previewImage && (
              <div className="mt-4">
                <Image
                  src={previewImage}
                  alt="Preview"
                  width={200}
                  className="rounded-lg border border-border"
                />
              </div>
            )}
          </Form.Item>

          {/* Optional Fields */}
          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Paid Date" name="paidAt">
              <DatePicker className="w-full" format="DD/MM/YYYY" />
            </Form.Item>

            <Form.Item label="Transfer Reference" name="transferReference">
              <Input placeholder="Reference number" />
            </Form.Item>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <Form.Item label="Bank Name" name="bankName">
              <Input placeholder="Bank name" />
            </Form.Item>

            <Form.Item label="Amount Paid" name="amountPaid">
              <InputNumber
                className="w-full"
                prefix="฿"
                min={0}
                step={0.01}
                precision={2}
                placeholder="Amount paid"
              />
            </Form.Item>
          </div>
        </Form>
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
        <Space className="w-full justify-end">
          <Button onClick={onClose} disabled={uploading}>
            Cancel
          </Button>
          <Button type="primary" onClick={handleSubmit} loading={uploading}>
            {isReplaceMode ? 'Replace Slip' : 'Upload Slip'}
          </Button>
        </Space>
      </div>
    </Modal>
  );
};

export default AttachSlipModal;
