import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Sidebar from '@/components/layout/Sidebar';
import Header from '@/components/layout/Header';
import { Card } from 'antd';
import { useProducts } from '@/contexts/ProductContext';
import {
  Package,
  ShoppingCart,
  TrendingUp,
  DollarSign,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { products } = useProducts();
  const [activeMenu, setActiveMenu] = useState('dashboard');

  // Calculate statistics
  const stats = {
    totalProducts: products.length,
    activeProducts: products.filter((p) => p.status === 'active').length,
    pendingProducts: products.filter((p) => p.status === 'pending').length,
    totalRevenue: products.reduce((sum, p) => sum + p.sellingPrice, 0),
  };

  const statCards = [
    {
      title: 'Total Products',
      value: stats.totalProducts,
      icon: <Package size={24} />,
      color: 'text-blue-500',
      bgColor: 'bg-blue-50',
      change: '+12%',
      trend: 'up',
    },
    {
      title: 'Active Products',
      value: stats.activeProducts,
      icon: <ShoppingCart size={24} />,
      color: 'text-green-500',
      bgColor: 'bg-green-50',
      change: '+8%',
      trend: 'up',
    },
    {
      title: 'Pending Products',
      value: stats.pendingProducts,
      icon: <TrendingUp size={24} />,
      color: 'text-orange-500',
      bgColor: 'bg-orange-50',
      change: '+3',
      trend: 'up',
    },
    {
      title: 'Total Revenue',
      value: `฿${stats.totalRevenue.toLocaleString('en-US', { minimumFractionDigits: 2 })}`,
      icon: <DollarSign size={24} />,
      color: 'text-purple-500',
      bgColor: 'bg-purple-50',
      change: '+15%',
      trend: 'up',
    },
  ];

  return (
    <div className="min-h-screen bg-background">
      <Sidebar activeKey={activeMenu} onSelect={setActiveMenu} />

      <div className="ml-64">
        <Header />

        <main className="p-6">
          {/* Page Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-foreground">Dashboard</h1>
            <p className="text-muted-foreground mt-1">
              Welcome back! Here's an overview of your store
            </p>
          </div>

          {/* Statistics Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
            {statCards.map((stat, index) => (
              <Card key={index} className="hover:shadow-lg transition-shadow">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <p className="text-sm text-muted-foreground mb-2">{stat.title}</p>
                    <p className="text-2xl font-bold text-foreground mb-2">{stat.value}</p>
                    <div className="flex items-center gap-1 text-sm">
                      {stat.trend === 'up' ? (
                        <ArrowUpRight size={14} className="text-green-500" />
                      ) : (
                        <ArrowDownRight size={14} className="text-red-500" />
                      )}
                      <span
                        className={stat.trend === 'up' ? 'text-green-500' : 'text-red-500'}
                      >
                        {stat.change}
                      </span>
                      <span className="text-muted-foreground ml-1">vs last month</span>
                    </div>
                  </div>
                  <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                    {stat.icon}
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Quick Actions */}
          <Card title="Quick Actions" className="mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Card
                className="cursor-pointer hover:shadow-md transition-shadow text-center"
                onClick={() => navigate('/products')}
              >
                <Package size={32} className="mx-auto mb-2 text-primary" />
                <h3 className="font-semibold">Manage Products</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  View and manage your product inventory
                </p>
              </Card>
              <Card
                className="cursor-pointer hover:shadow-md transition-shadow text-center"
                onClick={() => navigate('/add-product')}
              >
                <Package size={32} className="mx-auto mb-2 text-primary" />
                <h3 className="font-semibold">Add Products</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Search and add new products to your store
                </p>
              </Card>
              <Card className="cursor-pointer hover:shadow-md transition-shadow text-center">
                <ShoppingCart size={32} className="mx-auto mb-2 text-primary" />
                <h3 className="font-semibold">View Orders</h3>
                <p className="text-sm text-muted-foreground mt-1">
                  Check and manage customer orders
                </p>
              </Card>
            </div>
          </Card>

          {/* Recent Activity */}
          <Card title="Recent Products">
            <div className="space-y-4">
              {products.slice(0, 5).map((product) => (
                <div
                  key={product.id}
                  className="flex items-center justify-between p-3 border border-border rounded-lg hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-12 h-12 rounded-lg object-cover"
                    />
                    <div>
                      <p className="font-medium text-foreground">{product.name}</p>
                      <p className="text-sm text-muted-foreground">{product.brand}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-foreground">
                      ฿{product.sellingPrice.toLocaleString('en-US', { minimumFractionDigits: 2 })}
                    </p>
                    <span
                      className={`text-xs px-2 py-1 rounded ${
                        product.status === 'active'
                          ? 'bg-green-100 text-green-700'
                          : product.status === 'pending'
                            ? 'bg-orange-100 text-orange-700'
                            : 'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {product.status}
                    </span>
                  </div>
                </div>
              ))}
              {products.length === 0 && (
                <p className="text-center text-muted-foreground py-8">
                  No products yet. Add your first product to get started!
                </p>
              )}
            </div>
          </Card>
        </main>
      </div>
    </div>
  );
};

export default Dashboard;
