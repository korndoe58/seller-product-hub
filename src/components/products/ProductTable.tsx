import React, { useState } from 'react';
import { Table, Tag, Button, Tooltip, Image, Pagination } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { Edit, Eye, Trash2 } from 'lucide-react';
import { Product } from '@/types/product';

interface ProductTableProps {
  products: Product[];
  loading?: boolean;
}

const ProductTable: React.FC<ProductTableProps> = ({ products, loading }) => {
  const [selectedRowKeys, setSelectedRowKeys] = useState<React.Key[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const getStatusTag = (status: Product['status']) => {
    const config = {
      active: { color: 'success', text: 'Active' },
      inactive: { color: 'error', text: 'Inactive' },
      pending: { color: 'warning', text: 'Pending' },
    };
    const { color, text } = config[status];
    return <Tag color={color}>{text}</Tag>;
  };

  const formatPrice = (price: number, vat: number) => (
    <div>
      <div className="font-medium text-foreground">
        {price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
      <div className="text-xs text-muted-foreground">
        Inc VAT {vat.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
      <div className="text-xs text-muted-foreground">
        VAT 7% {(vat * 0.07).toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
    </div>
  );

  const columns: ColumnsType<Product> = [
    {
      title: 'Product',
      key: 'product',
      width: 350,
      render: (_, record) => (
        <div className="flex items-center gap-3">
          <Image
            src={record.image}
            alt={record.name}
            width={50}
            height={50}
            className="rounded-lg object-cover"
            preview={false}
          />
          <div className="min-w-0">
            <p className="font-medium text-foreground truncate max-w-[240px]">
              {record.name}
            </p>
            <p className="text-xs text-muted-foreground">{record.brand}</p>
          </div>
        </div>
      ),
    },
    {
      title: 'Barcode',
      dataIndex: 'barcode',
      key: 'barcode',
      width: 130,
      render: (barcode) => (
        <span className="font-mono text-sm text-muted-foreground">{barcode}</span>
      ),
    },
    {
      title: 'Category',
      dataIndex: 'category',
      key: 'category',
      width: 150,
      render: (category, record) => (
        <Tag
          style={{
            backgroundColor: `${record.categoryColor}20`,
            color: record.categoryColor,
            border: `1px solid ${record.categoryColor}40`,
          }}
        >
          {category}
        </Tag>
      ),
    },
    {
      title: 'Cost Price',
      key: 'costPrice',
      width: 130,
      render: (_, record) => formatPrice(record.costPrice, record.costPriceVat),
    },
    {
      title: 'Selling Price',
      key: 'sellingPrice',
      width: 130,
      render: (_, record) =>
        formatPrice(record.sellingPrice, record.sellingPriceVat),
    },
    {
      title: 'Discount',
      dataIndex: 'discount',
      key: 'discount',
      width: 90,
      align: 'center',
      render: (discount) => (
        <span className={discount > 0 ? 'text-primary font-medium' : 'text-muted-foreground'}>
          {discount}%
        </span>
      ),
    },
    {
      title: 'Status',
      dataIndex: 'status',
      key: 'status',
      width: 100,
      align: 'center',
      render: (status) => getStatusTag(status),
    },
    {
      title: 'Type',
      dataIndex: 'productType',
      key: 'productType',
      width: 130,
    },
    {
      title: 'Updated',
      key: 'updated',
      width: 120,
      render: (_, record) => (
        <span className="text-sm text-muted-foreground">
          {record.updatedDays === 0
            ? 'Today'
            : `${record.updatedDays} days ago`}
        </span>
      ),
    },
    {
      title: 'Actions',
      key: 'actions',
      width: 120,
      fixed: 'right',
      render: () => (
        <div className="flex items-center gap-1">
          <Tooltip title="Edit">
            <Button type="text" size="small" icon={<Edit size={16} />} />
          </Tooltip>
          <Tooltip title="View">
            <Button type="text" size="small" icon={<Eye size={16} />} />
          </Tooltip>
          <Tooltip title="Delete">
            <Button
              type="text"
              size="small"
              danger
              icon={<Trash2 size={16} />}
            />
          </Tooltip>
        </div>
      ),
    },
  ];

  const rowSelection = {
    selectedRowKeys,
    onChange: (keys: React.Key[]) => setSelectedRowKeys(keys),
  };

  const paginatedProducts = products.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  return (
    <div className="bg-card rounded-xl border border-border overflow-hidden">
      <Table
        rowSelection={rowSelection}
        columns={columns}
        dataSource={paginatedProducts}
        rowKey="id"
        loading={loading}
        pagination={false}
        scroll={{ x: 1400 }}
        className="product-table"
      />
      <div className="flex items-center justify-between px-4 py-3 border-t border-border">
        <span className="text-sm text-muted-foreground">
          {(currentPage - 1) * pageSize + 1}-
          {Math.min(currentPage * pageSize, products.length)} of{' '}
          {products.length} products
        </span>
        <Pagination
          current={currentPage}
          pageSize={pageSize}
          total={products.length}
          onChange={(page, size) => {
            setCurrentPage(page);
            setPageSize(size);
          }}
          showSizeChanger
          pageSizeOptions={['10', '20', '50']}
        />
      </div>
    </div>
  );
};

export default ProductTable;
