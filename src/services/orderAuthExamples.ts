/**
 * Example queries for Order Management authorization
 * These demonstrate how to use the service functions for order-related authorization
 */

import { canUserAccessBranch, getUserAccessibleBranches, assertUserOrgAccess } from './orgService';

/**
 * Example 1: Check if user can access a specific branch for order creation
 * This is used when creating an order with a sellerBranchId
 */
export async function exampleCheckBranchAccess() {
  const userId = 'user_123';
  const sellerBranchId = 'branch_456';

  try {
    const hasAccess = await canUserAccessBranch(userId, sellerBranchId);
    
    if (!hasAccess) {
      throw new Error('User does not have access to this branch');
    }

    // Proceed with order creation
    console.log('User can create order for this branch');
    return true;
  } catch (error) {
    console.error('Access denied:', error);
    return false;
  }
}

/**
 * Example 2: List all branches a user can access for order creation
 * This is used to populate a dropdown/select for branch selection
 */
export async function exampleListUserBranches() {
  const userId = 'user_123';

  const branches = await getUserAccessibleBranches(userId);

  // Format for UI dropdown
  const branchOptions = branches.map((branch) => ({
    value: branch.id,
    label: `${branch.branchName} (${branch.merchant.organization.name})`,
    branchCode: branch.branchCode,
    merchant: branch.merchant.displayName,
    organization: branch.merchant.organization.name,
    address: branch.address,
  }));

  return branchOptions;
}

/**
 * Example 3: Verify user has access to organization before order operations
 * This is used for buyer-side operations where buyerOrgId is used
 */
export async function exampleVerifyOrgAccess() {
  const userId = 'user_123';
  const buyerOrgId = 'org_789';

  try {
    await assertUserOrgAccess(userId, buyerOrgId);
    
    // User has access, proceed with order operations
    console.log('User has access to organization');
    return true;
  } catch (error) {
    console.error('Access denied:', error);
    return false;
  }
}

/**
 * Example 4: Complete authorization check for order creation
 * Checks both seller branch access and buyer org access
 */
export async function exampleOrderAuthorization(
  userId: string,
  sellerBranchId: string,
  buyerOrgId: string
) {
  // Check seller branch access
  const canAccessSellerBranch = await canUserAccessBranch(userId, sellerBranchId);
  if (!canAccessSellerBranch) {
    throw new Error('User does not have access to seller branch');
  }

  // Check buyer org access
  await assertUserOrgAccess(userId, buyerOrgId);

  // Both checks passed, user can create order
  return true;
}

/**
 * Example 5: Get branch details with full context for order display
 * NOTE: This should be an API call in production
 */
export async function exampleGetBranchForOrder(sellerBranchId: string) {
  // TODO: Replace with API call
  // const response = await fetch(`/api/branches/${sellerBranchId}`);
  // return response.json();
  
  return null;
}
