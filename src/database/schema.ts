import { appSchema, tableSchema } from '@nozbe/watermelondb';

export const schema = appSchema({
  version: 1,
  tables: [
    // Products Table
    tableSchema({
      name: 'products',
      columns: [
        { name: 'barcode', type: 'string', isOptional: true, isIndexed: true },
        { name: 'name', type: 'string', isIndexed: true },
        { name: 'name_en', type: 'string', isOptional: true },
        { name: 'category_id', type: 'string', isIndexed: true },
        { name: 'cost_price', type: 'number' },
        { name: 'sell_price', type: 'number' },
        { name: 'wholesale_price', type: 'number', isOptional: true },
        { name: 'vip_price', type: 'number', isOptional: true },
        { name: 'stock_qty', type: 'number' },
        { name: 'min_stock', type: 'number' },
        { name: 'max_stock', type: 'number', isOptional: true },
        { name: 'unit', type: 'string' },
        { name: 'image_uri', type: 'string', isOptional: true },
        { name: 'expiry_date', type: 'number', isOptional: true },
        { name: 'location', type: 'string', isOptional: true },
        { name: 'tax_rate', type: 'number' },
        { name: 'is_active', type: 'boolean' },
        { name: 'is_composite', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Categories Table
    tableSchema({
      name: 'categories',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'parent_id', type: 'string', isOptional: true },
        { name: 'icon', type: 'string', isOptional: true },
        { name: 'color', type: 'string', isOptional: true },
        { name: 'sort_order', type: 'number' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
      ],
    }),

    // Invoices Table
    tableSchema({
      name: 'invoices',
      columns: [
        { name: 'invoice_no', type: 'string', isIndexed: true },
        { name: 'type', type: 'string', isIndexed: true }, // sale/purchase/sale_return/purchase_return
        { name: 'customer_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'supplier_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'user_id', type: 'string' },
        { name: 'subtotal', type: 'number' },
        { name: 'discount_amount', type: 'number' },
        { name: 'tax_amount', type: 'number' },
        { name: 'total', type: 'number' },
        { name: 'paid_amount', type: 'number' },
        { name: 'remaining', type: 'number' },
        { name: 'status', type: 'string' }, // paid/partial/unpaid/cancelled
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'ref_invoice_id', type: 'string', isOptional: true },
        { name: 'cash_session_id', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number', isIndexed: true },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Invoice Items Table
    tableSchema({
      name: 'invoice_items',
      columns: [
        { name: 'invoice_id', type: 'string', isIndexed: true },
        { name: 'product_id', type: 'string', isIndexed: true },
        { name: 'product_name', type: 'string' },
        { name: 'qty', type: 'number' },
        { name: 'unit_price', type: 'number' },
        { name: 'cost_price', type: 'number' },
        { name: 'discount', type: 'number' },
        { name: 'tax_rate', type: 'number' },
        { name: 'total', type: 'number' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number' },
      ],
    }),

    // Customers Table
    tableSchema({
      name: 'customers',
      columns: [
        { name: 'name', type: 'string', isIndexed: true },
        { name: 'phone', type: 'string', isIndexed: true },
        { name: 'email', type: 'string', isOptional: true },
        { name: 'type', type: 'string' }, // retail/wholesale/vip/company
        { name: 'credit_limit', type: 'number' },
        { name: 'balance', type: 'number' },
        { name: 'loyalty_points', type: 'number' },
        { name: 'discount_rate', type: 'number' },
        { name: 'tax_number', type: 'string', isOptional: true },
        { name: 'address', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Suppliers Table
    tableSchema({
      name: 'suppliers',
      columns: [
        { name: 'name', type: 'string', isIndexed: true },
        { name: 'phone', type: 'string', isOptional: true },
        { name: 'email', type: 'string', isOptional: true },
        { name: 'tax_number', type: 'string', isOptional: true },
        { name: 'cr_number', type: 'string', isOptional: true },
        { name: 'balance', type: 'number' },
        { name: 'payment_terms', type: 'number' },
        { name: 'address', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
      ],
    }),

    // Payments Table
    tableSchema({
      name: 'payments',
      columns: [
        { name: 'invoice_id', type: 'string', isIndexed: true },
        { name: 'customer_id', type: 'string', isOptional: true, isIndexed: true },
        { name: 'supplier_id', type: 'string', isOptional: true },
        { name: 'method_id', type: 'string' },
        { name: 'method_name', type: 'string' },
        { name: 'amount', type: 'number' },
        { name: 'reference', type: 'string', isOptional: true },
        { name: 'cash_session_id', type: 'string', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number', isIndexed: true },
      ],
    }),

    // Installments Table
    tableSchema({
      name: 'installments',
      columns: [
        { name: 'invoice_id', type: 'string', isIndexed: true },
        { name: 'customer_id', type: 'string', isIndexed: true },
        { name: 'installment_no', type: 'number' },
        { name: 'amount', type: 'number' },
        { name: 'due_date', type: 'number', isIndexed: true },
        { name: 'paid_date', type: 'number', isOptional: true },
        { name: 'paid_amount', type: 'number' },
        { name: 'status', type: 'string' }, // pending/paid/late/partial
        { name: 'created_at', type: 'number' },
        { name: 'updated_at', type: 'number' },
      ],
    }),

    // Stock Movements Table
    tableSchema({
      name: 'stock_movements',
      columns: [
        { name: 'product_id', type: 'string', isIndexed: true },
        { name: 'type', type: 'string' }, // in/out/adjustment/damaged/transfer
        { name: 'qty', type: 'number' },
        { name: 'qty_before', type: 'number' },
        { name: 'qty_after', type: 'number' },
        { name: 'reason', type: 'string', isOptional: true },
        { name: 'invoice_id', type: 'string', isOptional: true },
        { name: 'user_id', type: 'string' },
        { name: 'notes', type: 'string', isOptional: true },
        { name: 'created_at', type: 'number', isIndexed: true },
      ],
    }),

    // Cash Sessions Table
    tableSchema({
      name: 'cash_sessions',
      columns: [
        { name: 'user_id', type: 'string' },
        { name: 'opening_balance', type: 'number' },
        { name: 'closing_balance', type: 'number', isOptional: true },
        { name: 'actual_balance', type: 'number', isOptional: true },
        { name: 'difference', type: 'number', isOptional: true },
        { name: 'total_sales', type: 'number' },
        { name: 'total_returns', type: 'number' },
        { name: 'total_expenses', type: 'number' },
        { name: 'status', type: 'string' }, // open/closed
        { name: 'opened_at', type: 'number' },
        { name: 'closed_at', type: 'number', isOptional: true },
        { name: 'notes', type: 'string', isOptional: true },
      ],
    }),

    // Expenses Table
    tableSchema({
      name: 'expenses',
      columns: [
        { name: 'cash_session_id', type: 'string', isOptional: true },
        { name: 'category', type: 'string' },
        { name: 'description', type: 'string' },
        { name: 'amount', type: 'number' },
        { name: 'user_id', type: 'string' },
        { name: 'created_at', type: 'number', isIndexed: true },
      ],
    }),

    // Users Table
    tableSchema({
      name: 'users',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'username', type: 'string', isIndexed: true },
        { name: 'pin', type: 'string' },
        { name: 'role', type: 'string' }, // admin/cashier/accountant/warehouse
        { name: 'permissions', type: 'string' }, // JSON array
        { name: 'max_discount', type: 'number' },
        { name: 'is_active', type: 'boolean' },
        { name: 'created_at', type: 'number' },
      ],
    }),

    // Payment Methods Table
    tableSchema({
      name: 'payment_methods',
      columns: [
        { name: 'name', type: 'string' },
        { name: 'name_en', type: 'string', isOptional: true },
        { name: 'icon', type: 'string', isOptional: true },
        { name: 'type', type: 'string' }, // cash/card/transfer/wallet/custom
        { name: 'is_active', type: 'boolean' },
        { name: 'sort_order', type: 'number' },
        { name: 'created_at', type: 'number' },
      ],
    }),
  ],
});
