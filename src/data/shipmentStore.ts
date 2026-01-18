// Store to track products included in each shipment
// In production, this would be replaced with API calls

interface ShipmentProduct {
  productKey: string; // productSku or productName
  productName: string;
  productSku?: string;
  quantity: number;
  orderId: string;
}

interface Shipment {
  shipmentNo: string;
  products: ShipmentProduct[];
  createdAt: Date;
}

let shipmentsStore: Map<string, Shipment> = new Map();

/**
 * Store products included in a shipment
 */
export function createShipment(
  shipmentNo: string,
  products: Array<{
    productKey: string;
    productName: string;
    productSku?: string;
    quantity: number;
    orderId: string;
  }>
) {
  shipmentsStore.set(shipmentNo, {
    shipmentNo,
    products,
    createdAt: new Date(),
  });
}

/**
 * Get products included in a shipment
 */
export function getShipmentProducts(shipmentNo: string): ShipmentProduct[] {
  const shipment = shipmentsStore.get(shipmentNo);
  return shipment?.products || [];
}

/**
 * Get all products for a specific order in a shipment
 */
export function getOrderProductsInShipment(
  orderId: string,
  shipmentNo: string
): ShipmentProduct[] {
  const shipment = shipmentsStore.get(shipmentNo);
  if (!shipment) return [];
  
  return shipment.products.filter((p) => p.orderId === orderId);
}

/**
 * Get all shipments
 */
export function getAllShipments(): Shipment[] {
  return Array.from(shipmentsStore.values());
}

/**
 * Reset shipments (for testing)
 */
export function resetShipments() {
  shipmentsStore.clear();
}
