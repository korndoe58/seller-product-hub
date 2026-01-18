import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button, Dropdown, MenuProps } from 'antd';
import { Plus, Download, Upload, Settings, ChevronDown } from 'lucide-react';

const ProductActions: React.FC = () => {
  const navigate = useNavigate();
  const moreActions: MenuProps['items'] = [
    { key: 'hide', label: 'Hide Selected' },
    { key: 'bulk-edit', label: 'Bulk Edit' },
    { key: 'delete', label: 'Delete Selected', danger: true },
  ];

  return (
    <div className="flex items-center gap-3">
      <Button icon={<Download size={16} />}>Export</Button>
      <Button icon={<Upload size={16} />}>Import</Button>
      <Dropdown menu={{ items: moreActions }}>
        <Button icon={<Settings size={16} />}>
          More Actions <ChevronDown size={14} className="ml-1" />
        </Button>
      </Dropdown>
      <Button
        type="primary"
        icon={<Plus size={16} />}
        onClick={() => navigate('/add-product')}
      >
        Add Product
      </Button>
    </div>
  );
};

export default ProductActions;
