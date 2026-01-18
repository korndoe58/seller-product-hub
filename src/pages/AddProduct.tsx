import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Input, Button, Checkbox, Card, Image, Tag, message } from 'antd';
import { Search, ArrowLeft, CheckCircle2 } from 'lucide-react';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { sellerSystemProducts } from '@/data/sellerSystemProducts';
import { Product } from '@/types/product';
import { useProducts } from '@/contexts/ProductContext';

const AddProduct: React.FC = () => {
  const navigate = useNavigate();
  const { addProducts } = useProducts();
  const [activeMenu, setActiveMenu] = useState('product-list');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedProducts, setSelectedProducts] = useState<Set<string>>(new Set());

  const filteredProducts = useMemo(() => {
    if (!searchQuery.trim()) {
      return sellerSystemProducts;
    }

    const query = searchQuery.toLowerCase();
    return sellerSystemProducts.filter(
      (product) =>
        product.name.toLowerCase().includes(query) ||
        product.brand.toLowerCase().includes(query) ||
        product.barcode.includes(query) ||
        product.category.toLowerCase().includes(query)
    );
  }, [searchQuery]);

  const handleToggleSelect = (productId: string) => {
    setSelectedProducts((prev) => {
      const newSet = new Set(prev);
      if (newSet.has(productId)) {
        newSet.delete(productId);
      } else {
        newSet.add(productId);
      }
      return newSet;
    });
  };

  const handleSelectAll = () => {
    if (selectedProducts.size === filteredProducts.length) {
      setSelectedProducts(new Set());
    } else {
      setSelectedProducts(new Set(filteredProducts.map((p) => p.id)));
    }
  };

  const handleAddSelected = () => {
    if (selectedProducts.size === 0) {
      message.warning('Please select at least one product to add');
      return;
    }

    const productsToAdd: Product[] = filteredProducts
      .filter((product) => selectedProducts.has(product.id))
      .map((product) => ({
        ...product,
        id: `store-${Date.now()}-${product.id}`, // Generate unique ID
        status: 'pending' as const,
        updatedDays: 0,
      }));

    addProducts(productsToAdd);
    message.success(`Successfully added ${productsToAdd.length} product(s) to your store`);
    navigate('/products');
  };

  const formatPrice = (price: number, vat: number) => (
    <div>
      <div className="font-medium text-foreground">
        ฿{price.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
      <div className="text-xs text-muted-foreground">
        Inc VAT ฿{vat.toLocaleString('en-US', { minimumFractionDigits: 2 })}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeKey={activeMenu} onSelect={setActiveMenu} />

      <div className="ml-64">
        <Header />

        <main className="p-6">
          {/* Page Header */}
          <div className="flex items-center gap-4 mb-6">
            <Button
              icon={<ArrowLeft size={16} />}
              onClick={() => navigate('/products')}
              type="text"
            >
              Back
            </Button>
            <div>
              <h1 className="text-2xl font-bold text-foreground">Add Products</h1>
              <p className="text-muted-foreground mt-1">
                Search and select products from the seller system to add to your store
              </p>
            </div>
          </div>

          {/* Search Bar */}
          <Card className="mb-6">
            <div className="flex items-center gap-4">
              <Input
                size="large"
                placeholder="Search products by name, brand, barcode, or category..."
                prefix={<Search size={18} className="text-muted-foreground" />}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1"
              />
              <div className="flex items-center gap-2">
                <Button onClick={handleSelectAll}>
                  {selectedProducts.size === filteredProducts.length && filteredProducts.length > 0
                    ? 'Deselect All'
                    : 'Select All'}
                </Button>
                <Button
                  type="primary"
                  size="large"
                  onClick={handleAddSelected}
                  disabled={selectedProducts.size === 0}
                  icon={<CheckCircle2 size={16} />}
                >
                  Add Selected ({selectedProducts.size})
                </Button>
              </div>
            </div>
          </Card>

          {/* Product Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {filteredProducts.map((product) => {
              const isSelected = selectedProducts.has(product.id);
              return (
                <Card
                  key={product.id}
                  className={`cursor-pointer transition-all hover:shadow-lg ${
                    isSelected ? 'ring-2 ring-primary border-primary' : ''
                  }`}
                  onClick={() => handleToggleSelect(product.id)}
                >
                  <div className="flex flex-col gap-3">
                    <div className="flex items-start justify-between">
                      <Checkbox
                        checked={isSelected}
                        onChange={() => handleToggleSelect(product.id)}
                        onClick={(e) => e.stopPropagation()}
                      />
                      <Tag
                        style={{
                          backgroundColor: `${product.categoryColor}20`,
                          color: product.categoryColor,
                          border: `1px solid ${product.categoryColor}40`,
                        }}
                      >
                        {product.category}
                      </Tag>
                    </div>

                    <div className="flex justify-center">
                      <Image
                        src={product.image}
                        alt={product.name}
                        width={120}
                        height={120}
                        className="rounded-lg object-cover"
                        preview={false}
                      />
                    </div>

                    <div>
                      <h3 className="font-semibold text-foreground line-clamp-2 mb-1">
                        {product.name}
                      </h3>
                      <p className="text-sm text-muted-foreground mb-2">{product.brand}</p>
                      <p className="text-xs font-mono text-muted-foreground mb-3">
                        {product.barcode}
                      </p>
                    </div>

                    <div className="border-t border-border pt-3">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-xs text-muted-foreground">Cost Price</span>
                        {formatPrice(product.costPrice, product.costPriceVat)}
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="text-xs text-muted-foreground">Selling Price</span>
                        {formatPrice(product.sellingPrice, product.sellingPriceVat)}
                      </div>
                      {product.discount > 0 && (
                        <div className="mt-2">
                          <Tag color="red">Discount: {product.discount}%</Tag>
                        </div>
                      )}
                      <div className="mt-2">
                        <Tag>{product.productType}</Tag>
                      </div>
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>

          {filteredProducts.length === 0 && (
            <Card>
              <div className="text-center py-12">
                <p className="text-muted-foreground text-lg">
                  No products found matching "{searchQuery}"
                </p>
                <p className="text-muted-foreground text-sm mt-2">
                  Try adjusting your search terms
                </p>
              </div>
            </Card>
          )}
        </main>
      </div>
    </div>
  );
};

export default AddProduct;
