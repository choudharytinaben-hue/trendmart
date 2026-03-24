# TrendMart Shopping App

## Current State
New project. No existing application files.

## Requested Changes (Diff)

### Add
- Product catalog with categories (browse by category tabs)
- Product management CRUD (name, price, description, imageUrl, category, stock)
- Shopping cart (add/remove items, update quantities)
- Checkout summary page (order totals, items, shipping, tax)
- Admin management panel (add/edit/remove products, protected by admin role)
- Sample seed products across multiple categories

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Backend: Product store with CRUD operations; Cart operations per user; Category listing; Role-based admin check
2. Frontend: Storefront with header, category tabs, product grid, cart sidebar/panel, checkout summary page, admin panel
3. Authorization component for role-based admin access
4. Sample data seeded on first deploy
