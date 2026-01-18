# Prisma Schema Summary

## ✅ All Requirements Met

### Tables & Fields

| Table | Fields | Status |
|------|--------|--------|
| **users** | `id`, `email` (unique), `fullName`, `phone` (optional), `createdAt` | ✅ |
| **organizations** | `id`, `name`, `type` (BUYER/SELLER/BOTH), `taxId` (optional), `createdAt` | ✅ |
| **org_memberships** | `id`, `userId`, `orgId`, `role` (ADMIN/STAFF/PROCUREMENT), `status` (ACTIVE/INVITED/SUSPENDED), `isDefault` (optional), `joinedAt` | ✅ |
| **merchants** | `id`, `orgId` (unique), `merchantCode` (unique), `displayName`, `createdAt` | ✅ |
| **merchant_branches** | `id`, `merchantId`, `branchCode`, `branchName`, `addressId` (nullable), `active`, `createdAt` | ✅ |
| **addresses** | `id`, `line1`, `subdistrict`, `district`, `province`, `postcode`, `phone`, `createdAt` | ✅ |

### Relationships

1. ✅ **users 1..* <-> 1..* organizations** via `org_memberships`
2. ✅ **organizations 1..1 <-> 0..1 merchants** (enforced by `UNIQUE(orgId)`)
3. ✅ **merchants 1..* -> merchant_branches**

### Constraints & Indexes

- ✅ `org_memberships`: `@@unique([userId, orgId])`, `@@index([userId])`, `@@index([orgId])`
- ✅ `merchants`: `@unique(orgId)` (enforces 1:1), `@unique(merchantCode)`, `@@index([orgId])`
- ✅ `merchant_branches`: `@@unique([merchantId, branchCode])`, `@@index([merchantId])`, `@@index([addressId])`
- ✅ `organizations`: `@@index([type])` (optional but included)
- ✅ `addresses`: `@@index([province])` (optional but included)
- ✅ `users`: `@unique(email)`

### Foreign Key Behavior (onDelete)

- ✅ `org_memberships`: `onDelete: Cascade` from user/org
- ✅ `merchants`: `onDelete: Cascade` from organization
- ✅ `merchant_branches`: `onDelete: Cascade` from merchant
- ✅ `merchant_branches.addressId`: `onDelete: SetNull` (branch stays if address removed)

### Order Management Support

The schema is ready for future `orders` table with:
- `orders.seller_branch_id` → `merchant_branches.id` → `merchants.org_id` → `organizations.id`
- Access check: `org_memberships` where `user_id = ?` and `org_id = merchants.org_id` and `status = ACTIVE`

All necessary indexes are in place for efficient joins.
