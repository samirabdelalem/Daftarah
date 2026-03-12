import { Database } from '@nozbe/watermelondb';
import { Platform } from 'react-native';

import { createAdapter } from './adapter'; // Import platform-specific adapter

import Product from './models/Product';
import Customer from './models/Customer';
import Invoice from './models/Invoice';
import InvoiceItem from './models/InvoiceItem';
import Payment from './models/Payment';
import Category from './models/Category';
import PaymentMethod from './models/PaymentMethod';

console.log('Initializing Database... Platform:', Platform.OS);

let adapter;

try {
  adapter = createAdapter();
  if (!adapter) {
    throw new Error('Adapter creation returned null or undefined');
  }
} catch (error) {
  console.error('Critical Database Initialization Error:', error);
}

if (!adapter) {
  console.warn('Database adapter failed to initialize. Using a dummy adapter to prevent crash.');
  // Fallback to avoid immediate crash on import
  // But this will likely cause issues later
  adapter = { 
    dbName: 'failed', 
    schema: null,
    // Add dummy methods to prevent immediate crashes on calls
    batch: async () => {},
    unsafeResetDatabase: async () => {},
    getLocal: async () => null,
    setLocal: async () => {},
    removeLocal: async () => {},
    // Minimal query/find stubs
    find: async () => null,
    query: async () => [],
    count: async () => 0,
    getDeletedRecords: async () => ({ recordIds: [] }),
    destroyDeletedRecords: async () => {},
    // Relations/etc might fail, but basic queries should pass
  } as any; 
}

// Then, make a Watermelon database from it!
export const database = new Database({
  adapter: adapter as any,
  modelClasses: [
    Product,
    Customer,
    Invoice,
    InvoiceItem,
    Payment,
    Category,
    PaymentMethod,
  ],
});

// Seeding function
export const seedDatabase = async () => {
  if ((adapter as any).dbName === 'failed') {
    console.warn('Skipping seeding because database failed to initialize.');
    return;
  }

  try {
    const categoriesCount = await database.get('categories').query().fetchCount();
    if (categoriesCount === 0) {
      console.log('Seeding Categories...');
      await database.write(async () => {
        const categories = ['Beverages', 'Snacks', 'Electronics', 'Grocery', 'Vegetables'];
        for (const name of categories) {
          await database.get('categories').create((cat: any) => {
            cat.name = name;
            cat.isActive = true;
            cat.sortOrder = 0;
            // cat.createdAt is managed by WatermelonDB automatically if defined in schema?
            // Actually createdAt should be set manually or by decorator if using @date
            // But usually created_at is automatic if using standard sync, but here we set it manually
            // to be safe.
             // cat._raw.created_at = Date.now(); // If using _raw
             // But let's check the model definition.
             // @readonly @date('created_at') createdAt!: number;
             // Readonly fields should not be set via setters.
             // We should set them via _raw if needed, or rely on WatermelonDB behavior.
             // WatermelonDB automatically sets created_at/updated_at if they exist in schema.
          });
        }
      });
    }

    const paymentMethodsCount = await database.get('payment_methods').query().fetchCount();
    if (paymentMethodsCount === 0) {
      console.log('Seeding Payment Methods...');
      await database.write(async () => {
        const methods = [
          { name: 'Cash', type: 'cash', icon: 'cash-outline' },
          { name: 'Card', type: 'card', icon: 'card-outline' },
          { name: 'Credit', type: 'credit', icon: 'wallet-outline' },
        ];
        for (const method of methods) {
          await database.get('payment_methods').create((pm: any) => {
            pm.name = method.name;
            pm.type = method.type;
            pm.icon = method.icon;
            pm.isActive = true;
            pm.sortOrder = 0;
          });
        }
      });
    }

    const productsCount = await database.get('products').query().fetchCount();
    if (productsCount === 0) {
      console.log('Seeding Products...');
      await database.write(async () => {
        // Fetch categories to link
        const categories = await database.get('categories').query().fetch();
        const categoryMap = categories.reduce((acc: any, cat: any) => {
          acc[cat.name] = cat.id;
          return acc;
        }, {});

        const products = [
          { name: 'Cola 330ml', price: 2.5, cat: 'Beverages', stock: 100 },
          { name: 'Orange Juice', price: 3.0, cat: 'Beverages', stock: 50 },
          { name: 'Water 500ml', price: 1.0, cat: 'Beverages', stock: 200 },
          { name: 'Potato Chips', price: 1.5, cat: 'Snacks', stock: 80 },
          { name: 'Chocolate Bar', price: 2.0, cat: 'Snacks', stock: 120 },
          { name: 'Headphones', price: 25.0, cat: 'Electronics', stock: 15 },
          { name: 'USB Cable', price: 5.0, cat: 'Electronics', stock: 30 },
          { name: 'Rice 1kg', price: 4.5, cat: 'Grocery', stock: 60 },
          { name: 'Tomatoes 1kg', price: 2.0, cat: 'Vegetables', stock: 40 },
        ];

        for (const p of products) {
          await database.get('products').create((prod: any) => {
            prod.name = p.name;
            prod.sellPrice = p.price;
            prod.costPrice = p.price * 0.7;
            prod.stockQty = p.stock;
            prod.categoryId = categoryMap[p.cat] || '';
            prod.taxRate = 0;
            prod.isActive = true;
            prod.isComposite = false;
            prod.unit = 'pcs';
            prod.minStock = 5;
          });
        }
      });
    }
  } catch (error) {
    console.error('Seeding failed:', error);
  }
};
