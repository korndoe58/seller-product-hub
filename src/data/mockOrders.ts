import { OrderStatus, PaymentMethod, PaymentStatus, FulfillmentStatus } from '@/types/order';

export interface MockOrderItem {
  id: string;
  productName: string;
  productSku?: string | null;
  quantity: number;
  unit: string;
  priceExVat: number;
  vatRate: number;
  vatAmount: number;
  lineTotalExVat: number;
  lineTotalIncVat: number;
}

export interface MockOrder {
  id: string;
  qoNumber: string;
  sellerBranch: {
    id: string;
    branchName: string;
    merchant: {
      id: string;
      displayName: string;
      organization: {
        id: string;
        name: string;
      };
    };
    address?: {
      line1: string;
      province: string;
    } | null;
  };
  buyerName: string;
  buyerOrg?: {
    id: string;
    name: string;
  } | null;
  buyerUser?: {
    id: string;
    fullName: string;
    email: string;
  } | null;
  status: OrderStatus;
  fulfillmentStatus?: FulfillmentStatus;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  totalExVat: number;
  totalVat: number;
  totalIncVat: number;
  quotationRef?: string | null;
  notes?: string | null;
  shipmentNo?: string | null;
  createdAt: Date;
  updatedAt: Date;
  items: MockOrderItem[];
  paymentEvidence?: {
    id: string;
    evidenceUrl: string;
    version: number;
    uploadedAt: Date;
    transferReference?: string;
  } | null;
}

export const mockOrders: MockOrder[] = [
  {
    id: 'order-1',
    qoNumber: 'QO-2024-001',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'Global Trading Co.',
    buyerOrg: {
      id: 'org-2',
      name: 'Global Trading Co.',
    },
    status: OrderStatus.CONFIRMED,
    fulfillmentStatus: FulfillmentStatus.NOT_STARTED,
    paymentMethod: PaymentMethod.CREDIT_LINE,
    paymentStatus: PaymentStatus.VERIFIED,
    shipmentNo: null,
    totalExVat: 50000.00,
    totalVat: 3500.00,
    totalIncVat: 53500.00,
    quotationRef: 'QT-2024-001',
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    updatedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    paymentEvidence: null,
    items: [
      {
        id: 'item-1',
        productName: 'Premium Paint Container DOS PARADISE KV',
        productSku: 'DOS-PAINT-001',
        quantity: 10,
        unit: 'EA',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 20000.00,
        lineTotalIncVat: 21400.00,
      },
      {
        id: 'item-2',
        productName: 'Construction Cement Bag 50kg Premium Grade',
        productSku: 'SCG-CEMENT-001',
        quantity: 50,
        unit: 'BAG',
        priceExVat: 300.00,
        vatRate: 7.00,
        vatAmount: 21.00,
        lineTotalExVat: 15000.00,
        lineTotalIncVat: 16050.00,
      },
      {
        id: 'item-3',
        productName: 'UPVC Pipe Lynn 90x200 Brown Color',
        productSku: 'LYNN-PIPE-001',
        quantity: 20,
        unit: 'EA',
        priceExVat: 750.00,
        vatRate: 7.00,
        vatAmount: 52.50,
        lineTotalExVat: 15000.00,
        lineTotalIncVat: 16050.00,
      },
    ],
  },
  {
    id: 'order-2',
    qoNumber: 'QO-2024-002',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'John Smith',
    buyerUser: {
      id: 'user-2',
      fullName: 'John Smith',
      email: 'john.smith@example.com',
    },
    status: OrderStatus.PENDING,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    paymentStatus: PaymentStatus.SUBMITTED,
    totalExVat: 15000.00,
    totalVat: 1050.00,
    totalIncVat: 16050.00,
    quotationRef: null,
    shipmentNo: null,
    createdAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    paymentEvidence: {
      id: 'evidence-1',
      evidenceUrl: 'https://via.placeholder.com/300x200?text=Payment+Slip',
      version: 1,
      uploadedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      transferReference: 'PAY-2024-001', // Same payment number for grouping test
    },
    items: [
      {
        id: 'item-4',
        productName: 'Giant Kingkong Frying Pan 6 Pieces Set',
        productSku: 'SCG-PAN-001',
        quantity: 5,
        unit: 'SET',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 10000.00,
        lineTotalIncVat: 10700.00,
      },
      {
        id: 'item-5',
        productName: 'White Tile Adhesive Construction 50kg',
        productSku: 'TPPL-ADHESIVE-001',
        quantity: 10,
        unit: 'BAG',
        priceExVat: 500.00,
        vatRate: 7.00,
        vatAmount: 35.00,
        lineTotalExVat: 5000.00,
        lineTotalIncVat: 5350.00,
      },
    ],
  },
  {
    id: 'order-3',
    qoNumber: 'QO-2024-003',
    sellerBranch: {
      id: 'branch-2',
      branchName: 'Acme Warehouse Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '456 Business Park',
        province: 'Bangkok',
      },
    },
    buyerName: 'ABC Construction Ltd.',
    buyerOrg: {
      id: 'org-3',
      name: 'ABC Construction Ltd.',
    },
    status: OrderStatus.PROCESSING,
    paymentMethod: PaymentMethod.CREDIT_CARD,
    paymentStatus: PaymentStatus.VERIFIED,
    totalExVat: 75000.00,
    totalVat: 5250.00,
    totalIncVat: 80250.00,
    quotationRef: 'QT-2024-003',
    shipmentNo: null,
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000), // 3 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    paymentEvidence: null,
    items: [
      {
        id: 'item-6',
        productName: 'MITSUBISHI Water Pump WP-85Q5 80W',
        productSku: 'MIT-PUMP-001',
        quantity: 3,
        unit: 'EA',
        priceExVat: 15000.00,
        vatRate: 7.00,
        vatAmount: 1050.00,
        lineTotalExVat: 45000.00,
        lineTotalIncVat: 48150.00,
      },
      {
        id: 'item-7',
        productName: 'Storage Cabinet 3 Tier 120x90 Brown',
        productSku: 'INDEX-CABINET-001',
        quantity: 10,
        unit: 'EA',
        priceExVat: 3000.00,
        vatRate: 7.00,
        vatAmount: 210.00,
        lineTotalExVat: 30000.00,
        lineTotalIncVat: 32100.00,
      },
    ],
  },
  {
    id: 'order-4',
    qoNumber: 'QO-2024-004',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'XYZ Trading',
    buyerOrg: {
      id: 'org-4',
      name: 'XYZ Trading',
    },
    status: OrderStatus.SHIPPED,
    paymentMethod: PaymentMethod.CREDIT_LINE,
    paymentStatus: PaymentStatus.VERIFIED,
    totalExVat: 25000.00,
    totalVat: 1750.00,
    totalIncVat: 26750.00,
    quotationRef: 'QT-2024-004',
    shipmentNo: 'SHIP-2024-000004',
    createdAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    paymentEvidence: null,
    items: [
      {
        id: 'item-8',
        productName: 'Ceramic Tile Repair Kit 50gm Pro',
        productSku: 'BEGER-REPAIR-001',
        quantity: 100,
        unit: 'EA',
        priceExVat: 150.00,
        vatRate: 7.00,
        vatAmount: 10.50,
        lineTotalExVat: 15000.00,
        lineTotalIncVat: 16050.00,
      },
      {
        id: 'item-9',
        productName: 'Decorative Wall Panel 160x80 Brown',
        productSku: 'INDEX-PANEL-001',
        quantity: 5,
        unit: 'EA',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 10000.00,
        lineTotalIncVat: 10700.00,
      },
    ],
  },
  {
    id: 'order-5',
    qoNumber: 'QO-2024-005',
    sellerBranch: {
      id: 'branch-2',
      branchName: 'Acme Warehouse Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '456 Business Park',
        province: 'Bangkok',
      },
    },
    buyerName: 'Mary Johnson',
    buyerUser: {
      id: 'user-3',
      fullName: 'Mary Johnson',
      email: 'mary.johnson@example.com',
    },
    status: OrderStatus.DELIVERED,
    paymentMethod: PaymentMethod.CASH,
    paymentStatus: PaymentStatus.VERIFIED,
    totalExVat: 8000.00,
    totalVat: 560.00,
    totalIncVat: 8560.00,
    quotationRef: null,
    shipmentNo: 'SHIP-2024-000005',
    createdAt: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000), // 15 days ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    paymentEvidence: null,
    items: [
      {
        id: 'item-10',
        productName: 'UPVC Door Frame Lynn Premium White',
        productSku: 'LYNN-DOOR-001',
        quantity: 2,
        unit: 'EA',
        priceExVat: 4000.00,
        vatRate: 7.00,
        vatAmount: 280.00,
        lineTotalExVat: 8000.00,
        lineTotalIncVat: 8560.00,
      },
    ],
  },
  {
    id: 'order-6',
    qoNumber: 'QO-2024-006',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'DEF Industries',
    buyerOrg: {
      id: 'org-5',
      name: 'DEF Industries',
    },
    status: OrderStatus.DRAFT,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    paymentStatus: PaymentStatus.PENDING,
    totalExVat: 12000.00,
    totalVat: 840.00,
    totalIncVat: 12840.00,
    quotationRef: null,
    shipmentNo: null,
    createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    paymentEvidence: null,
    items: [
      {
        id: 'item-11',
        productName: 'Premium Paint Container DOS PARADISE KV',
        productSku: 'DOS-PAINT-001',
        quantity: 6,
        unit: 'EA',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 12000.00,
        lineTotalIncVat: 12840.00,
      },
    ],
  },
  {
    id: 'order-7',
    qoNumber: 'QO-2024-007',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'GHI Supplies Co.',
    buyerOrg: {
      id: 'org-6',
      name: 'GHI Supplies Co.',
    },
    status: OrderStatus.CANCELLED,
    paymentMethod: PaymentMethod.CREDIT_LINE,
    paymentStatus: PaymentStatus.REFUNDED,
    totalExVat: 30000.00,
    totalVat: 2100.00,
    totalIncVat: 32100.00,
    quotationRef: 'QT-2024-007',
    shipmentNo: null,
    createdAt: new Date(Date.now() - 12 * 24 * 60 * 60 * 1000), // 12 days ago
    updatedAt: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000), // 10 days ago
    paymentEvidence: null,
    items: [
      {
        id: 'item-12',
        productName: 'Construction Cement Bag 50kg Premium Grade',
        productSku: 'SCG-CEMENT-001',
        quantity: 100,
        unit: 'BAG',
        priceExVat: 300.00,
        vatRate: 7.00,
        vatAmount: 21.00,
        lineTotalExVat: 30000.00,
        lineTotalIncVat: 32100.00,
      },
    ],
  },
  {
    id: 'order-8',
    qoNumber: 'QO-2024-008',
    sellerBranch: {
      id: 'branch-2',
      branchName: 'Acme Warehouse Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '456 Business Park',
        province: 'Bangkok',
      },
    },
    buyerName: 'JKL Materials',
    buyerOrg: {
      id: 'org-7',
      name: 'JKL Materials',
    },
    status: OrderStatus.REFUNDED,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    paymentStatus: PaymentStatus.REJECTED,
    totalExVat: 5000.00,
    totalVat: 350.00,
    totalIncVat: 5350.00,
    quotationRef: null,
    shipmentNo: null,
    createdAt: new Date(Date.now() - 18 * 24 * 60 * 60 * 1000), // 18 days ago
    updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000), // 1 day ago
    paymentEvidence: {
      id: 'evidence-2',
      evidenceUrl: 'https://via.placeholder.com/300x200?text=Payment+Slip',
      version: 1,
      uploadedAt: new Date(Date.now() - 17 * 24 * 60 * 60 * 1000),
    },
    items: [
      {
        id: 'item-13',
        productName: 'Giant Kingkong Frying Pan 6 Pieces Set',
        productSku: 'SCG-PAN-001',
        quantity: 2,
        unit: 'SET',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 4000.00,
        lineTotalIncVat: 4280.00,
      },
      {
        id: 'item-14',
        productName: 'White Tile Adhesive Construction 50kg',
        productSku: 'TPPL-ADHESIVE-001',
        quantity: 2,
        unit: 'BAG',
        priceExVat: 500.00,
        vatRate: 7.00,
        vatAmount: 35.00,
        lineTotalExVat: 1000.00,
        lineTotalIncVat: 1070.00,
      },
    ],
  },
  // PENDING order with REJECTED payment status
  {
    id: 'order-pending-rejected',
    qoNumber: 'QO-2024-REJ',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'Rejected Payment Test Co.',
    buyerOrg: {
      id: 'org-rej',
      name: 'Rejected Payment Test Co.',
    },
    status: OrderStatus.PENDING,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    paymentStatus: PaymentStatus.REJECTED,
    totalExVat: 25000.00,
    totalVat: 1750.00,
    totalIncVat: 26750.00,
    quotationRef: 'QT-2024-REJ',
    shipmentNo: null,
    createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000), // 5 days ago
    updatedAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000), // 4 days ago
    paymentEvidence: {
      id: 'evidence-rejected',
      evidenceUrl: 'https://via.placeholder.com/300x200?text=Payment+Slip+Rejected',
      version: 1,
      uploadedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
      transferReference: 'PAY-2024-REJ-001',
    },
    items: [
      {
        id: 'item-rej-1',
        productName: 'Test Product for Rejected Payment',
        productSku: 'SKU-REJ-001',
        quantity: 10,
        unit: 'PCS',
        priceExVat: 2000.00,
        vatRate: 7.00,
        vatAmount: 140.00,
        lineTotalExVat: 20000.00,
        lineTotalIncVat: 21400.00,
      },
      {
        id: 'item-rej-2',
        productName: 'Another Product Item',
        productSku: 'SKU-REJ-002',
        quantity: 5,
        unit: 'BOX',
        priceExVat: 1000.00,
        vatRate: 7.00,
        vatAmount: 70.00,
        lineTotalExVat: 5000.00,
        lineTotalIncVat: 5350.00,
      },
    ],
  },
  // Payment No with 20 orders for collapse/expand testing
  ...Array.from({ length: 20 }, (_, index) => {
    const orderNum = index + 1;
    const itemCount = orderNum % 5 === 0 ? 5 : (orderNum % 3 === 0 ? 3 : 2);
    const basePrice = 1000 + (orderNum % 10) * 100; // Vary prices between 1000-1900
    const quantity = 1 + (orderNum % 4); // Vary quantities between 1-4
    const vatRate = 7.00;
    const lineTotalExVat = basePrice * quantity;
    const vatAmount = lineTotalExVat * (vatRate / 100);
    const lineTotalIncVat = lineTotalExVat + vatAmount;
    
    return {
      id: `order-payment-20-${orderNum}`,
      qoNumber: `QO-2024-PAY20-${String(orderNum).padStart(3, '0')}`,
      sellerBranch: {
        id: 'branch-1',
        branchName: 'Acme Main Branch',
        merchant: {
          id: 'merchant-1',
          displayName: 'Acme Merchant',
          organization: {
            id: 'org-1',
            name: 'Acme Corporation',
          },
        },
        address: {
          line1: '123 Main Street',
          province: 'Bangkok',
        },
      },
      buyerName: 'Bulk Payment Test Company',
      buyerOrg: {
        id: 'org-pay20',
        name: 'Bulk Payment Test Company',
      },
      status: OrderStatus.PENDING,
      paymentMethod: PaymentMethod.BANK_TRANSFER,
      paymentStatus: PaymentStatus.SUBMITTED, // All 20 orders have SUBMITTED status for consistent grouping
      totalExVat: lineTotalExVat,
      totalVat: vatAmount,
      totalIncVat: lineTotalIncVat,
      quotationRef: orderNum % 3 === 0 ? `QT-2024-PAY20-${String(orderNum).padStart(3, '0')}` : null,
      shipmentNo: null,
      createdAt: new Date(Date.now() - (orderNum % 7) * 24 * 60 * 60 * 1000), // Spread across last 7 days
      updatedAt: new Date(Date.now() - (orderNum % 7) * 24 * 60 * 60 * 1000),
      paymentEvidence: {
        id: `evidence-pay20-${orderNum}`,
        evidenceUrl: `https://via.placeholder.com/300x200?text=Payment+Slip+PAY20+${orderNum}`,
        version: 1,
        uploadedAt: new Date(Date.now() - (orderNum % 7) * 24 * 60 * 60 * 1000 + 1 * 60 * 60 * 1000),
        transferReference: 'PAY-2024-20-ORDERS', // Same payment number for all 20 orders
      },
      items: Array.from({ length: itemCount }, (_, itemIndex) => {
        const itemNum = itemIndex + 1;
        const itemBasePrice = basePrice / itemCount;
        const itemQuantity = quantity / itemCount;
        const itemLineTotalExVat = itemBasePrice * itemQuantity;
        const itemVatAmount = itemLineTotalExVat * (vatRate / 100);
        const itemLineTotalIncVat = itemLineTotalExVat + itemVatAmount;

        return {
          id: `item-pay20-${orderNum}-${itemNum}`,
          productName: `Product Item ${itemNum} - Payment 20 Orders Test ${orderNum}`,
          productSku: `SKU-PAY20-${String(orderNum).padStart(3, '0')}-${String(itemNum).padStart(3, '0')}`,
          quantity: itemQuantity,
          unit: itemIndex % 3 === 0 ? 'PCS' : itemIndex % 3 === 1 ? 'BOX' : 'SET',
          priceExVat: itemBasePrice,
          vatRate: vatRate,
          vatAmount: itemVatAmount,
          lineTotalExVat: itemLineTotalExVat,
          lineTotalIncVat: itemLineTotalIncVat,
        };
      }),
    };
  }),
  // Order with 100 products to test progressive disclosure
  {
    id: 'order-100-items',
    qoNumber: 'QO-2024-100',
    sellerBranch: {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    buyerName: 'Mega Wholesale Distributor',
    buyerOrg: {
      id: 'org-3',
      name: 'Mega Wholesale Distributor',
    },
    status: OrderStatus.PENDING,
    paymentMethod: PaymentMethod.BANK_TRANSFER,
    paymentStatus: PaymentStatus.SUBMITTED,
    totalExVat: 500000.00,
    totalVat: 35000.00,
    totalIncVat: 535000.00,
    quotationRef: 'QT-2024-100',
    shipmentNo: null,
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    paymentEvidence: {
      id: 'evidence-100',
      evidenceUrl: 'https://via.placeholder.com/300x200?text=Payment+Slip+100',
      version: 1,
      uploadedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      transferReference: 'PAY-2024-001', // Same payment number as order-2 for grouping test
    },
    items: Array.from({ length: 100 }, (_, index) => {
      const itemNumber = index + 1;
      const basePrice = 100 + (index % 50) * 50; // Vary prices between 100-2500
      const quantity = 1 + (index % 10); // Vary quantities between 1-10
      const vatRate = 7.00;
      const lineTotalExVat = basePrice * quantity;
      const vatAmount = lineTotalExVat * (vatRate / 100);
      const lineTotalIncVat = lineTotalExVat + vatAmount;

      return {
        id: `item-100-${itemNumber}`,
        productName: `Product Item ${itemNumber} - Test Product for Large Order`,
        productSku: `SKU-${String(itemNumber).padStart(4, '0')}`,
        quantity: quantity,
        unit: index % 3 === 0 ? 'PCS' : index % 3 === 1 ? 'BOX' : 'SET',
        priceExVat: basePrice,
        vatRate: vatRate,
        vatAmount: vatAmount,
        lineTotalExVat: lineTotalExVat,
        lineTotalIncVat: lineTotalIncVat,
      };
    }),
  },
  // Generate 50 orders with variant conditions
  ...Array.from({ length: 50 }, (_, index) => {
    const orderNum = index + 1;
    const daysAgo = orderNum % 30; // Spread across last 30 days
    const itemCount = orderNum % 10 === 0 ? 100 : (orderNum % 5 === 0 ? 15 : (orderNum % 3 === 0 ? 8 : (orderNum % 2 === 0 ? 3 : 1)));
    
    // Varied statuses
    const statuses = [
      OrderStatus.DRAFT,
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PROCESSING,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
      OrderStatus.REFUNDED,
    ];
    const status = statuses[orderNum % statuses.length];
    
    // Varied payment methods
    // PENDING orders must use BANK_TRANSFER only
    let paymentMethod: PaymentMethod;
    if (status === OrderStatus.PENDING) {
      paymentMethod = PaymentMethod.BANK_TRANSFER;
    } else {
      const paymentMethods = [
        PaymentMethod.CREDIT_LINE,
        PaymentMethod.BANK_TRANSFER,
        PaymentMethod.CREDIT_CARD,
        PaymentMethod.CASH,
        PaymentMethod.OTHER,
      ];
      paymentMethod = paymentMethods[orderNum % paymentMethods.length];
    }
    
    // Varied payment statuses
    // For PENDING orders, ensure some have REJECTED payment status
    let paymentStatus: PaymentStatus;
    if (status === OrderStatus.PENDING) {
      // For PENDING orders: SUBMITTED (most common), REJECTED (some), or PENDING (few)
      const pendingPaymentStatuses = [
        PaymentStatus.SUBMITTED,
        PaymentStatus.SUBMITTED,
        PaymentStatus.SUBMITTED,
        PaymentStatus.REJECTED,
        PaymentStatus.PENDING,
      ];
      paymentStatus = pendingPaymentStatuses[orderNum % pendingPaymentStatuses.length];
    } else {
      // For other statuses, use varied payment statuses
      const paymentStatuses = [
        PaymentStatus.PENDING,
        PaymentStatus.SUBMITTED,
        PaymentStatus.VERIFIED,
        PaymentStatus.REJECTED,
        PaymentStatus.REFUNDED,
      ];
      paymentStatus = paymentStatuses[orderNum % paymentStatuses.length];
    }
    
    // Payment evidence only for SUBMITTED, VERIFIED, or REJECTED with bank transfer/credit card
    const hasPaymentEvidence = 
      (paymentStatus === PaymentStatus.SUBMITTED || 
       paymentStatus === PaymentStatus.VERIFIED || 
       paymentStatus === PaymentStatus.REJECTED) &&
      (paymentMethod === PaymentMethod.BANK_TRANSFER || 
       paymentMethod === PaymentMethod.CREDIT_CARD);
    
    // Varied branches
    const branchId = orderNum % 2 === 0 ? 'branch-1' : 'branch-2';
    const branchName = orderNum % 2 === 0 ? 'Acme Main Branch' : 'Acme Warehouse Branch';
    
    // Varied buyers
    const buyers = [
      'Global Trading Co.',
      'Mega Wholesale Distributor',
      'Premium Retail Chain',
      'Industrial Supply Inc.',
      'Commercial Distributors Ltd.',
      'Bulk Purchase Corp.',
      'Retail Partners Group',
      'Wholesale Solutions Co.',
    ];
    const buyerName = buyers[orderNum % buyers.length];
    
    // Generate items
    const items: MockOrderItem[] = Array.from({ length: itemCount }, (_, itemIndex) => {
      const itemNum = itemIndex + 1;
      const basePrice = 50 + (itemIndex % 20) * 25; // Vary prices
      const quantity = itemCount === 1 ? 1 : (1 + (itemIndex % 5)); // Vary quantities
      const vatRate = 7.00;
      const lineTotalExVat = basePrice * quantity;
      const vatAmount = lineTotalExVat * (vatRate / 100);
      const lineTotalIncVat = lineTotalExVat + vatAmount;

      return {
        id: `item-${orderNum}-${itemNum}`,
        productName: itemCount === 1 
          ? `Single Product Order ${orderNum}`
          : `Product Item ${itemNum} - Order ${orderNum}`,
        productSku: `SKU-${String(orderNum).padStart(3, '0')}-${String(itemNum).padStart(3, '0')}`,
        quantity: quantity,
        unit: itemIndex % 3 === 0 ? 'PCS' : itemIndex % 3 === 1 ? 'BOX' : 'SET',
        priceExVat: basePrice,
        vatRate: vatRate,
        vatAmount: vatAmount,
        lineTotalExVat: lineTotalExVat,
        lineTotalIncVat: lineTotalIncVat,
      };
    });
    
    // Calculate totals
    const totalExVat = items.reduce((sum, item) => sum + item.lineTotalExVat, 0);
    const totalVat = items.reduce((sum, item) => sum + item.vatAmount, 0);
    const totalIncVat = items.reduce((sum, item) => sum + item.lineTotalIncVat, 0);
    
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const updatedAt = paymentStatus === PaymentStatus.REJECTED || status === OrderStatus.CANCELLED
      ? new Date(Date.now() - (daysAgo - 1) * 24 * 60 * 60 * 1000)
      : createdAt;

    return {
      id: `order-variant-${orderNum}`,
      qoNumber: `QO-2024-${String(orderNum).padStart(3, '0')}`,
      sellerBranch: {
        id: branchId,
        branchName: branchName,
        merchant: {
          id: 'merchant-1',
          displayName: 'Acme Merchant',
          organization: {
            id: 'org-1',
            name: 'Acme Corporation',
          },
        },
        address: {
          line1: branchId === 'branch-1' ? '123 Main Street' : '456 Business Park',
          province: 'Bangkok',
        },
      },
      buyerName: buyerName,
      buyerOrg: {
        id: `org-${(orderNum % 3) + 1}`,
        name: buyerName,
      },
      status: status,
      fulfillmentStatus: status === OrderStatus.CONFIRMED 
        ? (status === OrderStatus.CONFIRMED && orderNum % 3 === 0 
            ? FulfillmentStatus.READY_TO_SHIP 
            : orderNum % 2 === 0 
            ? FulfillmentStatus.PARCELIZING 
            : FulfillmentStatus.NOT_STARTED)
        : FulfillmentStatus.NOT_STARTED,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      totalExVat: totalExVat,
      totalVat: totalVat,
      totalIncVat: totalIncVat,
      quotationRef: orderNum % 3 === 0 ? `QT-2024-${String(orderNum).padStart(3, '0')}` : null,
      notes: orderNum % 5 === 0 ? `Special notes for order ${orderNum}` : null,
      shipmentNo: (status === OrderStatus.SHIPPED || status === OrderStatus.DELIVERED)
        ? `SHIP-2024-${String(608 + orderNum).padStart(6, '0')}`
        : null,
      createdAt: createdAt,
      updatedAt: updatedAt,
      paymentEvidence: hasPaymentEvidence ? {
        id: `evidence-${orderNum}`,
        evidenceUrl: `https://via.placeholder.com/300x200?text=Payment+Slip+${orderNum}`,
        version: 1,
        uploadedAt: new Date(createdAt.getTime() + 1 * 60 * 60 * 1000), // 1 hour after order
        // For PENDING orders, assign same payment number to some orders for grouping test
        transferReference: status === OrderStatus.PENDING && orderNum % 3 === 0
          ? `PAY-2024-${String(Math.floor(orderNum / 3)).padStart(3, '0')}` // Group every 3rd PENDING order
          : hasPaymentEvidence && (paymentMethod === PaymentMethod.BANK_TRANSFER || 
                                   paymentMethod === PaymentMethod.CREDIT_CARD)
          ? `PAY-2024-${String(orderNum).padStart(6, '0')}`
          : undefined,
      } : null,
      items: items,
    };
  }),
  // Generate 25 orders with DELIVERED status
  ...Array.from({ length: 25 }, (_, index) => {
    const orderNum = index + 1;
    const daysAgo = orderNum % 30; // Spread across last 30 days
    const itemCount = orderNum % 5 === 0 ? 12 : (orderNum % 3 === 0 ? 6 : (orderNum % 2 === 0 ? 4 : 2));
    
    // Varied payment methods
    const paymentMethods = [
      PaymentMethod.CREDIT_LINE,
      PaymentMethod.BANK_TRANSFER,
      PaymentMethod.CREDIT_CARD,
      PaymentMethod.CASH,
    ];
    const paymentMethod = paymentMethods[orderNum % paymentMethods.length];
    
    // Delivered orders typically have VERIFIED payment status
    const paymentStatus = PaymentStatus.VERIFIED;
    
    // Payment evidence for bank transfer/credit card
    const hasPaymentEvidence = 
      paymentMethod === PaymentMethod.BANK_TRANSFER || 
      paymentMethod === PaymentMethod.CREDIT_CARD;
    
    // Varied branches
    const branchId = orderNum % 2 === 0 ? 'branch-1' : 'branch-2';
    const branchName = orderNum % 2 === 0 ? 'Acme Main Branch' : 'Acme Warehouse Branch';
    
    // Varied buyers
    const buyers = [
      'Global Trading Co.',
      'Mega Wholesale Distributor',
      'Premium Retail Chain',
      'Industrial Supply Inc.',
      'Commercial Distributors Ltd.',
      'Bulk Purchase Corp.',
      'Retail Partners Group',
      'Wholesale Solutions Co.',
    ];
    const buyerName = buyers[orderNum % buyers.length];
    
    // Generate items
    const items: MockOrderItem[] = Array.from({ length: itemCount }, (_, itemIndex) => {
      const itemNum = itemIndex + 1;
      const basePrice = 100 + (itemIndex % 15) * 50; // Vary prices
      const quantity = 1 + (itemIndex % 4); // Vary quantities
      const vatRate = 7.00;
      const lineTotalExVat = basePrice * quantity;
      const vatAmount = lineTotalExVat * (vatRate / 100);
      const lineTotalIncVat = lineTotalExVat + vatAmount;

      return {
        id: `item-delivered-${orderNum}-${itemNum}`,
        productName: `Delivered Product ${itemNum} - Order ${orderNum}`,
        productSku: `SKU-DEL-${String(orderNum).padStart(3, '0')}-${String(itemNum).padStart(3, '0')}`,
        quantity: quantity,
        unit: itemIndex % 3 === 0 ? 'PCS' : itemIndex % 3 === 1 ? 'BOX' : 'SET',
        priceExVat: basePrice,
        vatRate: vatRate,
        vatAmount: vatAmount,
        lineTotalExVat: lineTotalExVat,
        lineTotalIncVat: lineTotalIncVat,
      };
    });
    
    // Calculate totals
    const totalExVat = items.reduce((sum, item) => sum + item.lineTotalExVat, 0);
    const totalVat = items.reduce((sum, item) => sum + item.vatAmount, 0);
    const totalIncVat = items.reduce((sum, item) => sum + item.lineTotalIncVat, 0);
    
    const createdAt = new Date(Date.now() - (daysAgo + 5) * 24 * 60 * 60 * 1000); // Delivered orders are older
    const updatedAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000); // Updated when delivered

    return {
      id: `order-delivered-${orderNum}`,
      qoNumber: `QO-DEL-${String(orderNum).padStart(3, '0')}`,
      sellerBranch: {
        id: branchId,
        branchName: branchName,
        merchant: {
          id: 'merchant-1',
          displayName: 'Acme Merchant',
          organization: {
            id: 'org-1',
            name: 'Acme Corporation',
          },
        },
        address: {
          line1: branchId === 'branch-1' ? '123 Main Street' : '456 Business Park',
          province: 'Bangkok',
        },
      },
      buyerName: buyerName,
      buyerOrg: {
        id: `org-${(orderNum % 3) + 1}`,
        name: buyerName,
      },
      status: OrderStatus.DELIVERED,
      fulfillmentStatus: FulfillmentStatus.DELIVERED,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      totalExVat: totalExVat,
      totalVat: totalVat,
      totalIncVat: totalIncVat,
      quotationRef: orderNum % 2 === 0 ? `QT-DEL-${String(orderNum).padStart(3, '0')}` : null,
      notes: orderNum % 4 === 0 ? `Delivered order notes ${orderNum}` : null,
      shipmentNo: `SHIP-2024-${String(758 + orderNum).padStart(6, '0')}`,
      createdAt: createdAt,
      updatedAt: updatedAt,
      paymentEvidence: hasPaymentEvidence ? {
        id: `evidence-delivered-${orderNum}`,
        evidenceUrl: `https://via.placeholder.com/300x200?text=Payment+Slip+DEL+${orderNum}`,
        version: 1,
        uploadedAt: new Date(createdAt.getTime() + 1 * 60 * 60 * 1000), // 1 hour after order
      } : null,
      items: items,
    };
  }),
  // Generate 20 additional orders with variant statuses
  ...Array.from({ length: 20 }, (_, index) => {
    const orderNum = index + 1;
    const daysAgo = (orderNum % 20) + 1; // Spread across last 20 days
    const itemCount = orderNum % 7 === 0 ? 10 : (orderNum % 4 === 0 ? 5 : (orderNum % 2 === 0 ? 3 : 2));
    
    // Varied statuses - ensure good distribution
    const statuses = [
      OrderStatus.DRAFT,
      OrderStatus.DRAFT,
      OrderStatus.PENDING,
      OrderStatus.PENDING,
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.CONFIRMED,
      OrderStatus.SHIPPED,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.DELIVERED,
      OrderStatus.CANCELLED,
      OrderStatus.REFUNDED,
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.SHIPPED,
      OrderStatus.DELIVERED,
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
    ];
    const status = statuses[index];
    
    // Varied payment methods
    // PENDING orders must use BANK_TRANSFER only
    let paymentMethod: PaymentMethod;
    if (status === OrderStatus.PENDING) {
      paymentMethod = PaymentMethod.BANK_TRANSFER;
    } else {
      const paymentMethods = [
        PaymentMethod.CREDIT_LINE,
        PaymentMethod.BANK_TRANSFER,
        PaymentMethod.BANK_TRANSFER,
        PaymentMethod.CREDIT_CARD,
        PaymentMethod.CASH,
        PaymentMethod.OTHER,
      ];
      paymentMethod = paymentMethods[orderNum % paymentMethods.length];
    }
    
    // Varied payment statuses based on order status
    let paymentStatus: PaymentStatus;
    if (status === OrderStatus.CONFIRMED || status === OrderStatus.SHIPPED || status === OrderStatus.DELIVERED) {
      paymentStatus = PaymentStatus.VERIFIED;
    } else if (status === OrderStatus.REFUNDED) {
      paymentStatus = PaymentStatus.REFUNDED;
    } else if (status === OrderStatus.PENDING) {
      // For PENDING orders: mix of SUBMITTED, REJECTED, and PENDING
      const pendingPaymentStatuses = [
        PaymentStatus.SUBMITTED,
        PaymentStatus.SUBMITTED,
        PaymentStatus.SUBMITTED,
        PaymentStatus.REJECTED,
        PaymentStatus.PENDING,
      ];
      paymentStatus = pendingPaymentStatuses[orderNum % pendingPaymentStatuses.length];
    } else {
      paymentStatus = PaymentStatus.PENDING;
    }
    
    // Payment evidence only for SUBMITTED, VERIFIED, or REJECTED with bank transfer/credit card
    const hasPaymentEvidence = 
      (paymentStatus === PaymentStatus.SUBMITTED || 
       paymentStatus === PaymentStatus.VERIFIED || 
       paymentStatus === PaymentStatus.REJECTED) &&
      (paymentMethod === PaymentMethod.BANK_TRANSFER || 
       paymentMethod === PaymentMethod.CREDIT_CARD);
    
    // Varied branches
    const branchId = orderNum % 2 === 0 ? 'branch-1' : 'branch-2';
    const branchName = orderNum % 2 === 0 ? 'Acme Main Branch' : 'Acme Warehouse Branch';
    
    // Varied buyers
    const buyers = [
      'Global Trading Co.',
      'Mega Wholesale Distributor',
      'Premium Retail Chain',
      'Industrial Supply Inc.',
      'Commercial Distributors Ltd.',
      'Bulk Purchase Corp.',
      'Retail Partners Group',
      'Wholesale Solutions Co.',
      'Enterprise Buyers Ltd.',
      'Corporate Suppliers Inc.',
    ];
    const buyerName = buyers[orderNum % buyers.length];
    
    // Generate items
    const items: MockOrderItem[] = Array.from({ length: itemCount }, (_, itemIndex) => {
      const itemNum = itemIndex + 1;
      const basePrice = 75 + (itemIndex % 18) * 30; // Vary prices between 75-615

      // Fix: always assign a varied quantity, avoid 'itemCount === 1' comparison due to strict types
      const quantity: number = 1 + (itemIndex % 4);

      const vatRate = 7.00;
      const lineTotalExVat = basePrice * quantity;
      const vatAmount = lineTotalExVat * (vatRate / 100);
      const lineTotalIncVat = lineTotalExVat + vatAmount;

      return {
        id: `item-var-${orderNum}-${itemNum}`,
        productName: quantity === 1
          ? `Single Product Order Variant ${orderNum}`
          : `Product Item ${itemNum} - Variant Order ${orderNum}`,
        productSku: `SKU-VAR-${String(orderNum).padStart(3, '0')}-${String(itemNum).padStart(3, '0')}`,
        quantity: quantity,
        unit: itemIndex % 3 === 0 ? 'PCS' : itemIndex % 3 === 1 ? 'BOX' : 'SET',
        priceExVat: basePrice,
        vatRate: vatRate,
        vatAmount: vatAmount,
        lineTotalExVat: lineTotalExVat,
        lineTotalIncVat: lineTotalIncVat,
      };
    });
    
    // Calculate totals
    const totalExVat = items.reduce((sum, item) => sum + item.lineTotalExVat, 0);
    const totalVat = items.reduce((sum, item) => sum + item.vatAmount, 0);
    const totalIncVat = items.reduce((sum, item) => sum + item.lineTotalIncVat, 0);
    
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const updatedAt = paymentStatus === PaymentStatus.REJECTED || status === OrderStatus.CANCELLED
      ? new Date(Date.now() - (daysAgo - 1) * 24 * 60 * 60 * 1000)
      : createdAt;

    return {
      id: `order-variant-extra-${orderNum}`,
      qoNumber: `QO-2024-VAR-${String(orderNum).padStart(3, '0')}`,
      sellerBranch: {
        id: branchId,
        branchName: branchName,
        merchant: {
          id: 'merchant-1',
          displayName: 'Acme Merchant',
          organization: {
            id: 'org-1',
            name: 'Acme Corporation',
          },
        },
        address: {
          line1: branchId === 'branch-1' ? '123 Main Street' : '456 Business Park',
          province: 'Bangkok',
        },
      },
      buyerName: buyerName,
      buyerOrg: {
        id: `org-${(orderNum % 3) + 1}`,
        name: buyerName,
      },
      status: status,
      fulfillmentStatus: status === OrderStatus.CONFIRMED 
        ? (orderNum % 3 === 0 
            ? FulfillmentStatus.READY_TO_SHIP 
            : orderNum % 2 === 0 
            ? FulfillmentStatus.PARCELIZING 
            : FulfillmentStatus.NOT_STARTED)
        : FulfillmentStatus.NOT_STARTED,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      totalExVat: totalExVat,
      totalVat: totalVat,
      totalIncVat: totalIncVat,
      quotationRef: orderNum % 3 === 0 ? `QT-2024-VAR-${String(orderNum).padStart(3, '0')}` : null,
      notes: orderNum % 5 === 0 ? `Special notes for variant order ${orderNum}` : null,
      shipmentNo: (status === OrderStatus.SHIPPED || status === OrderStatus.DELIVERED)
        ? `SHIP-2024-VAR-${String(orderNum).padStart(6, '0')}`
        : null,
      createdAt: createdAt,
      updatedAt: updatedAt,
      paymentEvidence: hasPaymentEvidence ? {
        id: `evidence-var-${orderNum}`,
        evidenceUrl: `https://via.placeholder.com/300x200?text=Payment+Slip+VAR+${orderNum}`,
        version: 1,
        uploadedAt: new Date(createdAt.getTime() + 1 * 60 * 60 * 1000), // 1 hour after order
        // For PENDING orders, assign same payment number to some orders for grouping test
        transferReference: status === OrderStatus.PENDING && orderNum % 3 === 0
          ? `PAY-2024-VAR-${String(Math.floor(orderNum / 3)).padStart(3, '0')}` // Group every 3rd PENDING order
          : hasPaymentEvidence && (paymentMethod === PaymentMethod.BANK_TRANSFER || 
                                   paymentMethod === PaymentMethod.CREDIT_CARD)
          ? `PAY-2024-VAR-${String(orderNum).padStart(6, '0')}`
          : undefined,
      } : null,
      items: items,
    };
  }),
  // Generate CONFIRMED orders for Bulk Order Management - 250 unique products
  // Each order has unique products to ensure we reach 250 products total
  ...Array.from({ length: 125 }, (_, index) => {
    const orderNum = index + 1;
    const daysAgo = (orderNum % 30) + 1; // Spread across last 30 days
    // Each order has 2 unique products to reach 250 products (125 orders * 2 = 250)
    const itemCount = 2;
    
    const status = OrderStatus.CONFIRMED;
    const paymentMethod = PaymentMethod.CREDIT_LINE;
    const paymentStatus = PaymentStatus.VERIFIED; // CONFIRMED orders must have VERIFIED payment
    
    // Varied branches
    const branchId = orderNum % 2 === 0 ? 'branch-1' : 'branch-2';
    const branchName = orderNum % 2 === 0 ? 'Acme Main Branch' : 'Acme Warehouse Branch';
    
    // Varied buyers
    const buyers = [
      'Global Trading Co.',
      'Mega Wholesale Distributor',
      'Premium Retail Chain',
      'Industrial Supply Inc.',
      'Commercial Distributors Ltd.',
      'Bulk Purchase Corp.',
      'Retail Partners Group',
      'Wholesale Solutions Co.',
      'Enterprise Buyers Inc.',
      'Corporate Procurement Ltd.',
    ];
    const buyerName = buyers[orderNum % buyers.length];
    
    // Generate 2 unique products per order
    const items: MockOrderItem[] = Array.from({ length: itemCount }, (_, itemIndex) => {
      const globalProductNum = (orderNum - 1) * 2 + itemIndex + 1; // Unique product number across all orders (1-250)
      const itemNum = itemIndex + 1;
      const basePrice = 100 + (globalProductNum % 50) * 20; // Vary prices between 100-1080
      const quantity: number = 1 + (globalProductNum % 10); // Vary quantities between 1-10
      const vatRate = 7.00;
      const lineTotalExVat = basePrice * quantity;
      const vatAmount = lineTotalExVat * (vatRate / 100);
      const lineTotalIncVat = lineTotalExVat + vatAmount;

      // Product categories for variety
      const categories = [
        'Electronics', 'Home & Kitchen', 'Office Supplies', 'Tools & Hardware',
        'Sports & Outdoors', 'Automotive', 'Health & Beauty', 'Food & Beverage',
        'Clothing', 'Furniture', 'Toys & Games', 'Pet Supplies',
      ];
      const category = categories[globalProductNum % categories.length];
      
      return {
        id: `item-bulk-${orderNum}-${itemNum}`,
        productName: `${category} Product ${globalProductNum} - Bulk Order Item`,
        productSku: `BULK-SKU-${String(globalProductNum).padStart(6, '0')}`, // Unique SKU for each product (1-250)
        quantity: quantity,
        unit: itemIndex % 3 === 0 ? 'PCS' : itemIndex % 3 === 1 ? 'BOX' : 'SET',
        priceExVat: basePrice,
        vatRate: vatRate,
        vatAmount: vatAmount,
        lineTotalExVat: lineTotalExVat,
        lineTotalIncVat: lineTotalIncVat,
      };
    });
    
    // Calculate totals
    const totalExVat = items.reduce((sum, item) => sum + item.lineTotalExVat, 0);
    const totalVat = items.reduce((sum, item) => sum + item.vatAmount, 0);
    const totalIncVat = items.reduce((sum, item) => sum + item.lineTotalIncVat, 0);
    
    const createdAt = new Date(Date.now() - daysAgo * 24 * 60 * 60 * 1000);
    const updatedAt = createdAt;

    return {
      id: `order-bulk-${orderNum}`,
      qoNumber: `QO-2024-BULK-${String(orderNum).padStart(4, '0')}`,
      sellerBranch: {
        id: branchId,
        branchName: branchName,
        merchant: {
          id: 'merchant-1',
          displayName: 'Acme Merchant',
          organization: {
            id: 'org-1',
            name: 'Acme Corporation',
          },
        },
        address: {
          line1: branchId === 'branch-1' ? '123 Main Street' : '456 Business Park',
          province: 'Bangkok',
        },
      },
      buyerName: buyerName,
      buyerOrg: {
        id: `org-bulk-${(orderNum % 5) + 1}`,
        name: buyerName,
      },
      status: status,
      fulfillmentStatus: orderNum % 3 === 0 
        ? FulfillmentStatus.READY_TO_SHIP 
        : orderNum % 2 === 0 
        ? FulfillmentStatus.PARCELIZING 
        : FulfillmentStatus.NOT_STARTED,
      paymentMethod: paymentMethod,
      paymentStatus: paymentStatus,
      totalExVat: totalExVat,
      totalVat: totalVat,
      totalIncVat: totalIncVat,
      quotationRef: orderNum % 3 === 0 ? `QT-2024-BULK-${String(orderNum).padStart(4, '0')}` : null,
      notes: orderNum % 10 === 0 ? `Bulk order notes for order ${orderNum}` : null,
      shipmentNo: null, // CONFIRMED orders don't have shipment yet
      createdAt: createdAt,
      updatedAt: updatedAt,
      paymentEvidence: {
        id: `evidence-bulk-${orderNum}`,
        evidenceUrl: `https://via.placeholder.com/300x200?text=Payment+Slip+BULK+${orderNum}`,
        version: 1,
        uploadedAt: new Date(createdAt.getTime() + 1 * 60 * 60 * 1000), // 1 hour after order
        transferReference: `PAY-2024-BULK-${String(orderNum).padStart(6, '0')}`,
      },
      items: items,
    };
  }),
];
