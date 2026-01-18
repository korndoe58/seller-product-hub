import React from 'react';
import { Badge, Avatar, Dropdown, MenuProps } from 'antd';
import { Bell, ChevronDown, Store, CheckCircle } from 'lucide-react';
import { useBranch } from '@/contexts/BranchContext';

const Header: React.FC = () => {
  const { selectedBranch, branches, setSelectedBranch, loading } = useBranch();

  const userMenuItems: MenuProps['items'] = [
    { key: 'profile', label: 'My Profile' },
    { key: 'settings', label: 'Settings' },
    { type: 'divider' },
    { key: 'logout', label: 'Logout' },
  ];

  const branchMenuItems: MenuProps['items'] = branches.map((branch) => ({
    key: branch.id,
    label: `${branch.branchName} (${branch.merchant.organization.name})`,
    onClick: () => setSelectedBranch(branch),
  }));

  return (
    <header className="h-16 bg-card border-b border-border flex items-center justify-between px-6 sticky top-0 z-10">
      {/* Store Selector */}
      <div className="flex items-center gap-3">
        <Dropdown
          menu={{ items: branchMenuItems }}
          trigger={['click']}
          disabled={loading || branches.length === 0}
        >
          <div className="flex items-center gap-2 px-3 py-2 bg-secondary rounded-lg cursor-pointer hover:bg-secondary/80 transition-colors">
            <Store size={18} className="text-primary" />
            <span className="font-medium text-foreground">
              {loading ? 'Loading...' : selectedBranch?.branchName || 'Select Branch'}
            </span>
            {selectedBranch && (
              <span className="flex items-center gap-1 text-xs text-primary">
                <CheckCircle size={12} />
                Active
              </span>
            )}
            <ChevronDown size={16} className="text-muted-foreground" />
          </div>
        </Dropdown>
      </div>

      {/* Right Section */}
      <div className="flex items-center gap-4">
        {/* Notifications */}
        <Badge count={3} size="small">
          <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center cursor-pointer hover:bg-secondary/80 transition-colors">
            <Bell size={18} className="text-muted-foreground" />
          </div>
        </Badge>

        {/* Company Badge */}
        <div className="flex items-center gap-2 px-3 py-1.5 bg-secondary rounded-lg">
          <span className="text-sm text-muted-foreground">Company:</span>
          <span className="font-medium text-foreground">Acme Corp Ltd.</span>
          <span className="flex items-center gap-1 text-xs text-primary">
            <CheckCircle size={12} />
            Verified
          </span>
        </div>

        {/* User Profile */}
        <Dropdown menu={{ items: userMenuItems }} trigger={['click']}>
          <div className="flex items-center gap-3 cursor-pointer">
            <Avatar
              src="https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=40&h=40&fit=crop&crop=face"
              size={40}
            />
            <div className="hidden md:block">
              <p className="text-sm font-medium text-foreground">John Smith</p>
              <p className="text-xs text-muted-foreground">admin@store.com</p>
            </div>
            <ChevronDown size={16} className="text-muted-foreground" />
          </div>
        </Dropdown>
      </div>
    </header>
  );
};

export default Header;
