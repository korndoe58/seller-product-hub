import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Store,
  BarChart3,
  ShoppingCart,
  Package,
  FileText,
  Briefcase,
  Users,
  TrendingUp,
  Headphones,
  DollarSign,
  Ticket,
  Settings,
  FolderTree,
  Globe,
  Tag,
  Percent,
  ChevronDown,
  ChevronRight,
} from 'lucide-react';

interface MenuItem {
  key: string;
  label: string;
  icon: React.ReactNode;
  children?: MenuItem[];
}

const menuItems: MenuItem[] = [
  { key: 'dashboard', label: 'Dashboard', icon: <Store size={18} /> },
  { key: 'analytics', label: 'Business Analytics', icon: <BarChart3 size={18} /> },
  { key: 'orders', label: 'Orders', icon: <ShoppingCart size={18} /> },
];

const managementItems: MenuItem[] = [
  {
    key: 'products',
    label: 'Products',
    icon: <Package size={18} />,
    children: [
      { key: 'product-list', label: 'Product List', icon: <FileText size={16} /> },
      { key: 'import-products', label: 'Import Products', icon: <FileText size={16} /> },
    ],
  },
  { key: 'services', label: 'Services', icon: <Briefcase size={18} /> },
  { key: 'customers', label: 'Customers', icon: <Users size={18} /> },
  { key: 'marketing', label: 'Marketing', icon: <TrendingUp size={18} /> },
  { key: 'support', label: 'Support', icon: <Headphones size={18} /> },
  { key: 'finance', label: 'Finance', icon: <DollarSign size={18} /> },
  { key: 'coupons', label: 'Coupons', icon: <Ticket size={18} /> },
];

const merchantItems: MenuItem[] = [
  { key: 'store-settings', label: 'Store Settings', icon: <Settings size={18} /> },
  { key: 'categories', label: 'Product Categories', icon: <FolderTree size={18} /> },
  { key: 'online-store', label: 'Online Store', icon: <Globe size={18} /> },
  { key: 'decorations', label: 'Store Decorations', icon: <Tag size={18} /> },
  { key: 'promotions', label: 'Promotions', icon: <Percent size={18} /> },
];

interface SidebarProps {
  activeKey: string;
  onSelect: (key: string) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeKey, onSelect }) => {
  const navigate = useNavigate();
  const [expandedKeys, setExpandedKeys] = useState<string[]>(['products']);

  const toggleExpand = (key: string) => {
    setExpandedKeys((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );
  };

  const handleMenuClick = (key: string) => {
    onSelect(key);
    // Navigate based on menu key
    const routeMap: Record<string, string> = {
      dashboard: '/',
      'product-list': '/products',
      orders: '/orders',
    };
    if (routeMap[key]) {
      navigate(routeMap[key]);
    }
  };

  const renderMenuItem = (item: MenuItem, isChild = false) => {
    const hasChildren = item.children && item.children.length > 0;
    const isExpanded = expandedKeys.includes(item.key);
    const isActive = activeKey === item.key;

    return (
      <div key={item.key}>
        <div
          className={`sidebar-item ${isActive ? 'active' : ''} ${isChild ? 'pl-10' : ''} cursor-pointer`}
          onClick={() => {
            if (hasChildren) {
              toggleExpand(item.key);
            } else {
              handleMenuClick(item.key);
            }
          }}
        >
          {item.icon}
          <span className="flex-1">{item.label}</span>
          {hasChildren && (
            <span className="text-muted-foreground">
              {isExpanded ? <ChevronDown size={16} /> : <ChevronRight size={16} />}
            </span>
          )}
        </div>
        {hasChildren && isExpanded && (
          <div className="mt-1">
            {item.children!.map((child) => renderMenuItem(child, true))}
          </div>
        )}
      </div>
    );
  };

  return (
    <aside className="w-64 bg-sidebar-background border-r border-sidebar-border h-screen fixed left-0 top-0 overflow-y-auto">
      {/* Logo */}
      <div
        className="flex items-center gap-3 px-4 py-5 border-b border-sidebar-border cursor-pointer hover:bg-muted/50 transition-colors"
        onClick={() => {
          handleMenuClick('dashboard');
        }}
      >
        <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
          <LayoutDashboard className="text-primary-foreground" size={20} />
        </div>
        <div>
          <h1 className="font-bold text-foreground text-lg">SELLER HUB</h1>
          <span className="text-xs text-muted-foreground">Merchant Platform</span>
        </div>
      </div>

      {/* Dashboard Section */}
      <div className="py-4">
        <p className="px-4 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Dashboard
        </p>
        {menuItems.map((item) => renderMenuItem(item))}
      </div>

      {/* Management Section */}
      <div className="py-4 border-t border-sidebar-border">
        <p className="px-4 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Management
        </p>
        {managementItems.map((item) => renderMenuItem(item))}
      </div>

      {/* Merchant Center */}
      <div className="py-4 border-t border-sidebar-border">
        <p className="px-4 mb-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
          Merchant Center
        </p>
        {merchantItems.map((item) => renderMenuItem(item))}
      </div>
    </aside>
  );
};

export default Sidebar;
