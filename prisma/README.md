# Prisma Database Setup

## Environment Variables

Create a `.env` file in the root directory with:

```
DATABASE_URL="postgresql://user:password@localhost:5432/seller_product_hub?schema=public"
```

## Commands to Run

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Generate Prisma Client:**
   ```bash
   npm run db:generate
   ```

3. **Create and run migrations:**
   ```bash
   npm run db:migrate
   ```

4. **Seed the database:**
   ```bash
   npm run db:seed
   ```

5. **Open Prisma Studio (optional):**
   ```bash
   npm run db:studio
   ```

## Database Schema Overview

- **User**: Users in the system
- **Organization**: Organizations (BUYER/SELLER/BOTH)
- **OrgMembership**: Many-to-many relationship between User and Organization
- **Merchant**: One-to-one with Organization (enforced by unique constraint)
- **MerchantBranch**: One-to-many with Merchant
- **Address**: Optional addresses for branches

## Constraints

- `OrgMembership`: Unique constraint on `[userId, orgId]`
- `Merchant`: Unique constraint on `orgId` (enforces one merchant per org)
- `MerchantBranch`: Unique constraint on `[merchantId, branchCode]`

## Foreign Key Behavior

- All relations use `onDelete: Cascade` except `MerchantBranch.addressId` which uses `onDelete: SetNull` (address can be deleted without deleting branch)
