export interface Product {
  id: string;
  image: string;
  name: string;
  brand: string;
  barcode: string;
  category: string;
  categoryColor: string;
  costPrice: number;
  costPriceVat: number;
  sellingPrice: number;
  sellingPriceVat: number;
  discount: number;
  status: 'active' | 'inactive' | 'pending';
  productType: string;
  updatedDays: number;
}

export interface FilterState {
  search: string;
  category: string;
  productType: string;
  status: string;
}
