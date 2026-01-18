// Note: This service should be used on the backend/API layer
// For frontend, use API calls instead of direct Prisma access
import { MembershipStatus } from '@/types/order';

/**
 * Get all organizations that a user belongs to
 * NOTE: This should be an API call in production
 */
export async function getUserOrgs(userId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/users/${userId}/organizations`);
  // return response.json();
  
  return [];
}

/**
 * Assert that a user has access to an organization
 * NOTE: This should be an API call in production
 */
export async function assertUserOrgAccess(userId: string, orgId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/users/${userId}/organizations/${orgId}/access`);
  // if (!response.ok) throw new Error(`User ${userId} does not have access to organization ${orgId}`);
  // return response.json();
  
  throw new Error(`User ${userId} does not have access to organization ${orgId}`);
}

/**
 * Get merchant by organization ID
 * NOTE: This should be an API call in production
 */
export async function getMerchantByOrg(orgId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/organizations/${orgId}/merchant`);
  // return response.json();
  
  return null;
}

/**
 * Get all branches for a merchant
 * NOTE: This should be an API call in production
 */
export async function getBranchesByMerchant(merchantId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/merchants/${merchantId}/branches`);
  // return response.json();
  
  return [];
}

/**
 * Check if a user can access a specific branch
 * NOTE: This should be an API call in production
 */
export async function canUserAccessBranch(userId: string, sellerBranchId: string): Promise<boolean> {
  // TODO: Replace with API call
  // const response = await fetch(`/api/users/${userId}/branches/${sellerBranchId}/access`);
  // return response.ok;
  
  return false;
}

/**
 * List all branches across all organizations the user belongs to
 * NOTE: This should be an API call in production
 */
export async function getUserAccessibleBranches(userId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/users/${userId}/branches`);
  // return response.json();
  
  // Mock branches for testing
  return [
    {
      id: 'branch-1',
      branchName: 'Acme Main Branch',
      branchCode: 'ACME-B001',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
          type: 'SELLER' as any,
        },
      },
      address: {
        line1: '123 Main Street',
        province: 'Bangkok',
      },
    },
    {
      id: 'branch-2',
      branchName: 'Acme Warehouse Branch',
      branchCode: 'ACME-B002',
      merchant: {
        id: 'merchant-1',
        displayName: 'Acme Merchant',
        organization: {
          id: 'org-1',
          name: 'Acme Corporation',
          type: 'SELLER' as any,
        },
      },
      address: {
        line1: '456 Business Park',
        province: 'Bangkok',
      },
    },
  ] as any[];
}
