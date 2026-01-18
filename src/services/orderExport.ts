import { Order } from '@prisma/client';

interface ExportOrder {
  qoNumber: string;
  buyerName: string;
  branchName: string;
  organizationName: string;
  status: string;
  paymentMethod: string;
  totalExVat: number | string;
  totalVat: number | string;
  totalIncVat: number | string;
  quotationRef?: string | null;
  createdAt: string | Date;
  itemCount: number;
}

interface ExportPivotOrderItem {
  qoNumber: string;
  buyerName: string;
  branchName: string;
  organizationName: string;
  status: string;
  paymentMethod: string;
  quotationRef?: string | null;
  createdAt: string | Date;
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

/**
 * Convert orders to CSV format (list view)
 */
export function exportOrdersToCSV(orders: any[]): string {
  const headers = [
    'QO Number',
    'Buyer Name',
    'Branch',
    'Organization',
    'Status',
    'Payment Method',
    'Total Ex VAT',
    'Total VAT',
    'Total Inc VAT',
    'Quotation Ref',
    'Created Date',
    'Item Count',
  ];

  const rows = orders.map((order) => {
    const totalExVat = typeof order.totalExVat === 'string' ? parseFloat(order.totalExVat) : order.totalExVat;
    const totalVat = typeof order.totalVat === 'string' ? parseFloat(order.totalVat) : order.totalVat;
    const totalIncVat = typeof order.totalIncVat === 'string' ? parseFloat(order.totalIncVat) : order.totalIncVat;

    return [
      order.qoNumber,
      order.buyerName,
      order.sellerBranch?.branchName || '',
      order.sellerBranch?.merchant?.organization?.name || '',
      order.status,
      order.paymentMethod,
      totalExVat.toFixed(2),
      totalVat.toFixed(2),
      totalIncVat.toFixed(2),
      order.quotationRef || '',
      new Date(order.createdAt).toLocaleDateString('en-GB'),
      order.items?.length || 0,
    ];
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  // Add BOM for UTF-8 Excel compatibility
  return '\uFEFF' + csvContent;
}

/**
 * Convert orders to CSV format (pivot view - one row per line item)
 */
export function exportOrdersToCSVPivot(orders: any[]): string {
  const headers = [
    'QO Number',
    'Buyer Name',
    'Branch',
    'Organization',
    'Status',
    'Payment Method',
    'Quotation Ref',
    'Created Date',
    'Product Name',
    'Product SKU',
    'Quantity',
    'Unit',
    'Price Ex VAT',
    'VAT Rate',
    'VAT Amount',
    'Line Total Ex VAT',
    'Line Total Inc VAT',
  ];

  const rows: string[][] = [];

  orders.forEach((order) => {
    order.items?.forEach((item: any) => {
      rows.push([
        order.qoNumber,
        order.buyerName,
        order.sellerBranch?.branchName || '',
        order.sellerBranch?.merchant?.organization?.name || '',
        order.status,
        order.paymentMethod,
        order.quotationRef || '',
        new Date(order.createdAt).toLocaleDateString('en-GB'),
        item.productName,
        item.productSku || '',
        typeof item.quantity === 'string' ? item.quantity : item.quantity.toFixed(2),
        item.unit,
        typeof item.priceExVat === 'string' ? item.priceExVat : item.priceExVat.toFixed(2),
        typeof item.vatRate === 'string' ? item.vatRate : item.vatRate.toFixed(2),
        typeof item.vatAmount === 'string' ? item.vatAmount : item.vatAmount.toFixed(2),
        typeof item.lineTotalExVat === 'string' ? item.lineTotalExVat : item.lineTotalExVat.toFixed(2),
        typeof item.lineTotalIncVat === 'string' ? item.lineTotalIncVat : item.lineTotalIncVat.toFixed(2),
      ]);
    });
  });

  const csvContent = [headers, ...rows]
    .map((row) => row.map((cell) => `"${String(cell).replace(/"/g, '""')}"`).join(','))
    .join('\n');

  // Add BOM for UTF-8 Excel compatibility
  return '\uFEFF' + csvContent;
}

/**
 * Download CSV file
 */
export function downloadCSV(content: string, filename: string) {
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);

  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
