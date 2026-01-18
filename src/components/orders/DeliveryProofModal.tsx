import React, { useState } from 'react';
import { Modal, Upload, Form, Button, message, Image, Space, Tag } from 'antd';
import { UploadOutlined, DeleteOutlined } from '@ant-design/icons';
import { CheckCircle } from 'lucide-react';
import type { UploadFile } from 'antd';
import { OrderStatus } from '@/types/order';
import { updateOrderStatus } from '@/data/mockOrdersStore';

const MOCK_USER_ID = 'user_123';

interface DeliveryProofModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  order: {
    id: string;
    qoNumber: string;
    buyerName: string;
    shipmentNo?: string | null;
  };
}

const DeliveryProofModal: React.FC<DeliveryProofModalProps> = ({
  open,
  onClose,
  onSuccess,
  order,
}) => {
  const [form] = Form.useForm();
  const [doFileList, setDoFileList] = useState<UploadFile[]>([]);
  const [photoFileList, setPhotoFileList] = useState<UploadFile[]>([]);
  const [receivingNoteFileList, setReceivingNoteFileList] = useState<UploadFile[]>([]);
  const [uploading, setUploading] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ url: string; type: string } | null>(null);

  const handleFileChange = (
    info: any,
    setFileList: React.Dispatch<React.SetStateAction<UploadFile[]>>,
    type: string
  ) => {
    const { fileList: newFileList } = info;
    setFileList(newFileList);

    // Show preview for images
    if (newFileList.length > 0 && newFileList[newFileList.length - 1].originFileObj) {
      const file = newFileList[newFileList.length - 1].originFileObj;
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => {
          setPreviewImage({ url: e.target?.result as string, type });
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

  const handleRemove = (
    file: UploadFile,
    setFileList: React.Dispatch<React.SetStateAction<UploadFile[]>>,
    type: string
  ) => {
    setFileList((prev) => prev.filter((item) => item.uid !== file.uid));
    if (previewImage?.type === type) {
      setPreviewImage(null);
    }
  };

  const handleSubmit = async () => {
    try {
      // At least one file should be uploaded
      if (doFileList.length === 0 && photoFileList.length === 0 && receivingNoteFileList.length === 0) {
        message.error('Please upload at least one delivery proof document');
        return;
      }

      setUploading(true);

      // TODO: Replace with API call
      // const formData = new FormData();
      // doFileList.forEach((file) => {
      //   if (file.originFileObj) {
      //     formData.append('doDocuments', file.originFileObj);
      //   }
      // });
      // photoFileList.forEach((file) => {
      //   if (file.originFileObj) {
      //     formData.append('photoEvidence', file.originFileObj);
      //   }
      // });
      // receivingNoteFileList.forEach((file) => {
      //   if (file.originFileObj) {
      //     formData.append('receivingNotes', file.originFileObj);
      //   }
      // });
      // const response = await fetch(`/api/orders/${order.id}/delivery-proof`, {
      //   method: 'POST',
      //   body: formData,
      // });
      // if (!response.ok) throw new Error('Failed to upload delivery proof');

      // Mock: Simulate API call
      await new Promise((resolve) => setTimeout(resolve, 1000));

      // Update order status to DELIVERED
      updateOrderStatus(order.id, OrderStatus.DELIVERED);

      message.success('Delivery proof uploaded successfully. Order status updated to DELIVERED.');
      
      // Reset form
      form.resetFields();
      setDoFileList([]);
      setPhotoFileList([]);
      setReceivingNoteFileList([]);
      setPreviewImage(null);
      
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to upload delivery proof:', error);
      message.error('Failed to upload delivery proof. Please try again.');
    } finally {
      setUploading(false);
    }
  };

  const handleClose = () => {
    form.resetFields();
    setDoFileList([]);
    setPhotoFileList([]);
    setReceivingNoteFileList([]);
    setPreviewImage(null);
    onClose();
  };

  return (
    <Modal
      title={
        <div>
          <div className="font-semibold text-lg">Confirm Delivery</div>
          <div className="text-sm text-muted-foreground mt-1">
            Order: {order.qoNumber} • {order.buyerName}
            {order.shipmentNo && (
              <Tag color="blue" className="ml-2">Shipment: {order.shipmentNo}</Tag>
            )}
          </div>
        </div>
      }
      open={open}
      onCancel={handleClose}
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
        <div className="p-3 bg-blue-50 rounded border border-blue-200">
          <p className="text-sm text-muted-foreground mb-0">
            Please upload delivery proof documents to confirm successful delivery. At least one document is required.
          </p>
        </div>

        <Form form={form} layout="vertical">
          {/* Signed Delivery Order / POD Document */}
          <Form.Item
            label={
              <div className="font-medium">
                Signed Delivery Order (DO) / POD Document
              </div>
            }
          >
            <Upload
              fileList={doFileList}
              onChange={(info) => handleFileChange(info, setDoFileList, 'do')}
              beforeUpload={beforeUpload}
              multiple
              onRemove={(file) => handleRemove(file, setDoFileList, 'do')}
              accept="image/jpeg,image/jpg,image/png,application/pdf"
              listType="text"
            >
              <Button icon={<UploadOutlined />}>Upload DO/POD Document</Button>
            </Upload>
            <p className="text-xs text-muted-foreground mt-2">
              JPG, PNG, or PDF (max 10MB per file)
            </p>
            {previewImage?.type === 'do' && (
              <div className="mt-4">
                <Image
                  src={previewImage.url}
                  alt="Preview"
                  width={200}
                  className="rounded-lg border border-border"
                />
              </div>
            )}
          </Form.Item>

          {/* Photo Evidence */}
          <Form.Item
            label={
              <div className="font-medium">
                Photo Evidence
                <span className="text-xs text-muted-foreground ml-2">
                  (delivered goods + receiver signature if applicable)
                </span>
              </div>
            }
          >
            <Upload
              fileList={photoFileList}
              onChange={(info) => handleFileChange(info, setPhotoFileList, 'photo')}
              beforeUpload={beforeUpload}
              multiple
              onRemove={(file) => handleRemove(file, setPhotoFileList, 'photo')}
              accept="image/jpeg,image/jpg,image/png"
              listType="picture-card"
            >
              {photoFileList.length < 5 && (
                <div>
                  <UploadOutlined />
                  <div style={{ marginTop: 8 }}>Upload Photo</div>
                </div>
              )}
            </Upload>
            <p className="text-xs text-muted-foreground mt-2">
              JPG or PNG (max 10MB per file, up to 5 photos)
            </p>
            {previewImage?.type === 'photo' && (
              <div className="mt-4">
                <Image
                  src={previewImage.url}
                  alt="Preview"
                  width={200}
                  className="rounded-lg border border-border"
                />
              </div>
            )}
          </Form.Item>

          {/* Site Receiving Note / Warehouse Receiving Confirmation */}
          <Form.Item
            label={
              <div className="font-medium">
                Site Receiving Note / Warehouse Receiving Confirmation
              </div>
            }
          >
            <Upload
              fileList={receivingNoteFileList}
              onChange={(info) => handleFileChange(info, setReceivingNoteFileList, 'receiving')}
              beforeUpload={beforeUpload}
              multiple
              onRemove={(file) => handleRemove(file, setReceivingNoteFileList, 'receiving')}
              accept="image/jpeg,image/jpg,image/png,application/pdf"
              listType="text"
            >
              <Button icon={<UploadOutlined />}>Upload Receiving Note</Button>
            </Upload>
            <p className="text-xs text-muted-foreground mt-2">
              JPG, PNG, or PDF (max 10MB per file)
            </p>
            {previewImage?.type === 'receiving' && (
              <div className="mt-4">
                <Image
                  src={previewImage.url}
                  alt="Preview"
                  width={200}
                  className="rounded-lg border border-border"
                />
              </div>
            )}
          </Form.Item>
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
          <Button onClick={handleClose} disabled={uploading}>
            Cancel
          </Button>
          <Button
            type="primary"
            icon={<CheckCircle size={16} />}
            onClick={handleSubmit}
            loading={uploading}
          >
            Confirm Delivery
          </Button>
        </Space>
      </div>
    </Modal>
  );
};

export default DeliveryProofModal;
