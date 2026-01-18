import React, { useState, useEffect } from 'react';
import { Modal, Button, Form, Select, DatePicker, Input, Checkbox, message, Space, Tag } from 'antd';
import { Truck, Package } from 'lucide-react';
import { ShippingRequestType, ShippingRequestStatus } from '@/types/order';
import { createShippingRequest, Parcel } from '@/services/parcelService';
import dayjs, { Dayjs } from 'dayjs';

const { TextArea } = Input;
const MOCK_USER_ID = 'user_123';

interface ShippingRequestModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  order: {
    id: string;
    qoNumber: string;
    parcels: Parcel[];
  };
}

const ShippingRequestModal: React.FC<ShippingRequestModalProps> = ({
  open,
  onClose,
  onSuccess,
  order,
}) => {
  const [form] = Form.useForm();
  const [selectedParcels, setSelectedParcels] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  // Only show finalized parcels
  const availableParcels = order.parcels.filter((p) => p.finalized);

  useEffect(() => {
    if (open) {
      form.resetFields();
      setSelectedParcels([]);
    }
  }, [open, form]);

  const handleSubmit = async (values: {
    requestType: ShippingRequestType;
    scheduledAt?: Dayjs;
    notes?: string;
  }) => {
    if (selectedParcels.length === 0) {
      message.warning('Please select at least one parcel');
      return;
    }

    try {
      setLoading(true);
      await createShippingRequest(
        order.id,
        values.requestType,
        selectedParcels,
        values.scheduledAt?.toDate(),
        values.notes,
        MOCK_USER_ID
      );
      message.success('Shipping request created successfully');
      onSuccess();
      onClose();
    } catch (error) {
      console.error('Failed to create shipping request:', error);
      message.error('Failed to create shipping request');
    } finally {
      setLoading(false);
    }
  };

  return (
    <Modal
      title={
        <div>
          <div className="font-semibold text-lg">Create Shipping Request</div>
          <div className="text-sm text-muted-foreground mt-1">
            Order: {order.qoNumber}
          </div>
        </div>
      }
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
      {availableParcels.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          <Package size={48} className="mx-auto mb-4 opacity-50" />
          <p>No finalized parcels available</p>
          <p className="text-sm mt-2">Please finalize parcels before creating a shipping request</p>
        </div>
      ) : (
        <>
          <div style={{ flex: 1, overflowY: 'auto', paddingBottom: 16 }}>
            <Form form={form} layout="vertical" onFinish={handleSubmit}>
          <Form.Item
            label="Request Type"
            name="requestType"
            rules={[{ required: true, message: 'Please select request type' }]}
          >
            <Select placeholder="Select request type">
              <Select.Option value={ShippingRequestType.PICKUP}>
                <Space>
                  <Truck size={16} />
                  <span>Pickup</span>
                </Space>
              </Select.Option>
              <Select.Option value={ShippingRequestType.DROPOFF}>
                <Space>
                  <Package size={16} />
                  <span>Dropoff</span>
                </Space>
              </Select.Option>
            </Select>
          </Form.Item>

          <Form.Item
            label="Select Parcels"
            required
            help="Select one or more finalized parcels for this shipping request"
          >
            <div className="space-y-2 border rounded p-3 max-h-60 overflow-y-auto">
              {availableParcels.map((parcel) => (
                <div
                  key={parcel.id}
                  className="flex items-center justify-between p-2 hover:bg-gray-50 rounded"
                >
                  <div className="flex items-center gap-2">
                    <Checkbox
                      checked={selectedParcels.includes(parcel.id)}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setSelectedParcels([...selectedParcels, parcel.id]);
                        } else {
                          setSelectedParcels(selectedParcels.filter((id) => id !== parcel.id));
                        }
                      }}
                    />
                    <div>
                      <div className="font-medium">{parcel.parcelNumber}</div>
                      <div className="text-xs text-muted-foreground">
                        {parcel.items.length} item{parcel.items.length !== 1 ? 's' : ''}
                        {parcel.weight && ` • ${parcel.weight} kg`}
                      </div>
                    </div>
                  </div>
                  {parcel.finalized && (
                    <Tag color="green" size="small">Finalized</Tag>
                  )}
                </div>
              ))}
            </div>
            {selectedParcels.length > 0 && (
              <div className="mt-2 text-sm text-muted-foreground">
                {selectedParcels.length} parcel{selectedParcels.length !== 1 ? 's' : ''} selected
              </div>
            )}
          </Form.Item>

          <Form.Item
            label="Scheduled Date/Time (Optional)"
            name="scheduledAt"
          >
            <DatePicker
              showTime
              format="DD/MM/YYYY HH:mm"
              className="w-full"
              placeholder="Select scheduled date and time"
            />
          </Form.Item>

          <Form.Item
            label="Notes (Optional)"
            name="notes"
          >
            <TextArea
              rows={4}
              placeholder="Add any notes about this shipping request..."
            />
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
              <Button onClick={onClose}>Cancel</Button>
              <Button
                type="primary"
                onClick={() => form.submit()}
                loading={loading}
                disabled={selectedParcels.length === 0}
              >
                Create Shipping Request
              </Button>
            </Space>
          </div>
        </>
      )}
    </Modal>
  );
};

export default ShippingRequestModal;
