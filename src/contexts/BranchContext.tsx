import React, { createContext, useContext, useState, ReactNode, useEffect } from 'react';
import { getUserAccessibleBranches } from '@/services/orgService';

// Mock userId - in real app, get from auth context
const MOCK_USER_ID = 'user_123';

interface Branch {
  id: string;
  branchName: string;
  branchCode: string;
  merchant: {
    id: string;
    displayName: string;
    organization: {
      id: string;
      name: string;
      type: string;
    };
  };
  address?: {
    line1: string;
    province?: string;
  };
}

interface BranchContextType {
  selectedBranch: Branch | null;
  branches: Branch[];
  setSelectedBranch: (branch: Branch | null) => void;
  loading: boolean;
}

const BranchContext = createContext<BranchContextType | undefined>(undefined);

export const BranchProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [selectedBranch, setSelectedBranchState] = useState<Branch | null>(null);
  const [loading, setLoading] = useState(true);

  // Load branches on mount
  useEffect(() => {
    getUserAccessibleBranches(MOCK_USER_ID)
      .then((loadedBranches) => {
        setBranches(loadedBranches as Branch[]);
        // Set first branch as default if none selected
        if (loadedBranches.length > 0 && !selectedBranch) {
          setSelectedBranchState(loadedBranches[0] as Branch);
        }
        setLoading(false);
      })
      .catch((error) => {
        console.error('Failed to load branches:', error);
        setLoading(false);
      });
  }, []);

  const setSelectedBranch = (branch: Branch | null) => {
    setSelectedBranchState(branch);
    // Store in localStorage for persistence
    if (branch) {
      localStorage.setItem('selectedBranchId', branch.id);
    } else {
      localStorage.removeItem('selectedBranchId');
    }
  };

  // Load selected branch from localStorage on mount
  useEffect(() => {
    if (branches.length > 0) {
      const savedBranchId = localStorage.getItem('selectedBranchId');
      if (savedBranchId) {
        const savedBranch = branches.find((b) => b.id === savedBranchId);
        if (savedBranch) {
          setSelectedBranchState(savedBranch);
          return;
        }
      }
      // If no saved branch or saved branch not found, use first branch
      if (!selectedBranch && branches.length > 0) {
        setSelectedBranchState(branches[0]);
      }
    }
  }, [branches]);

  return (
    <BranchContext.Provider value={{ selectedBranch, branches, setSelectedBranch, loading }}>
      {children}
    </BranchContext.Provider>
  );
};

export const useBranch = () => {
  const context = useContext(BranchContext);
  if (context === undefined) {
    throw new Error('useBranch must be used within a BranchProvider');
  }
  return context;
};
