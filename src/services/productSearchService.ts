// Product search service for order filtering
// In production, this should make API calls to search products

export interface ProductSuggestion {
  id: string;
  name: string;
  sku: string;
  brand?: string;
  thumbnail?: string;
}

/**
 * Search products by name or SKU for autocomplete
 * Returns suggestions matching the query
 */
export async function searchProducts(query: string): Promise<ProductSuggestion[]> {
  if (!query || query.length < 2) {
    return [];
  }

  // TODO: Replace with API call
  // const response = await fetch(`/api/products/search?q=${encodeURIComponent(query)}`);
  // if (!response.ok) throw new Error('Failed to search products');
  // return response.json();

  // Mock implementation: Extract unique products from mock orders
  // In production, this would query a product master database
  const { getMockOrders } = await import('@/data/mockOrdersStore');
  const orders = getMockOrders();
  
  const productMap = new Map<string, ProductSuggestion>();
  
  orders.forEach((order) => {
    order.items.forEach((item) => {
      const key = item.productSku || item.productName;
      if (key && !productMap.has(key)) {
        const queryLower = query.toLowerCase();
        const nameMatch = item.productName.toLowerCase().includes(queryLower);
        const skuMatch = item.productSku?.toLowerCase().includes(queryLower);
        
        if (nameMatch || skuMatch) {
          productMap.set(key, {
            id: item.id || key,
            name: item.productName,
            sku: item.productSku || '',
            brand: undefined,
            thumbnail: undefined,
          });
        }
      }
    });
  });

  return Array.from(productMap.values()).slice(0, 10); // Limit to 10 suggestions
}

/**
 * Get product by SKU or name
 */
export async function getProductBySkuOrName(skuOrName: string): Promise<ProductSuggestion | null> {
  const suggestions = await searchProducts(skuOrName);
  return suggestions.find((p) => 
    p.sku.toLowerCase() === skuOrName.toLowerCase() || 
    p.name.toLowerCase() === skuOrName.toLowerCase()
  ) || null;
}
