import { database } from '../database';
import { Q } from '@nozbe/watermelondb';
import Invoice from '../database/models/Invoice';
import InvoiceItem from '../database/models/InvoiceItem';
import Product from '../database/models/Product';
import Customer from '../database/models/Customer';
import Payment from '../database/models/Payment';

interface ReturnItem {
  invoiceItemId: string;
  productId: string;
  qty: number;
  unitPrice: number;
  name: string;
}

interface ReturnData {
  originalInvoiceId: string;
  items: ReturnItem[];
  reason: string;
  method: 'cash' | 'credit' | 'exchange';
  notes?: string;
}

export const processSaleReturn = async (data: ReturnData) => {
  const { originalInvoiceId, items, reason, method, notes } = data;

  if (items.length === 0) throw new Error("No items selected for return");

  // Calculate totals
  const totalRefundAmount = items.reduce((sum, item) => sum + (item.qty * item.unitPrice), 0);
  const returnInvoiceNo = `RET-${Date.now().toString().slice(-6)}`;

  await database.write(async () => {
    // 1. Fetch Original Invoice
    const originalInvoice = await database.get<Invoice>('invoices').find(originalInvoiceId);
    
    // 2. Create Return Invoice Record
    const invoicesCollection = database.get<Invoice>('invoices');
    const returnInvoice = await invoicesCollection.create(inv => {
      inv.invoiceNo = returnInvoiceNo;
      inv.type = 'return_sale';
      inv.userId = 'admin'; // Placeholder
      inv.customerId = originalInvoice.customerId;
      inv.subtotal = totalRefundAmount;
      inv.discountAmount = 0;
      inv.taxAmount = 0;
      inv.total = totalRefundAmount;
      
      // If method is cash, we paid out. If credit, we owe them (reduce balance).
      inv.paidAmount = method === 'cash' ? totalRefundAmount : 0; 
      inv.remaining = method === 'credit' ? totalRefundAmount : 0;
      inv.status = method === 'credit' ? 'unpaid' : 'paid'; // 'unpaid' here means not yet settled via cash? Or settled via credit? 
      // Let's assume 'paid' if it's cash or credit (wallet), 'unpaid' if pending.
      // For simplicity, if credit, we adjust customer balance immediately, so it's "paid" in terms of transaction completion.
      inv.status = 'paid'; 
      
      inv.notes = `Return for ${originalInvoice.invoiceNo}. Reason: ${reason}. ${notes || ''}`;
      inv.refInvoiceId = originalInvoiceId; // We need to add this field to Schema if not exists, or put in notes. 
      // Current schema has refInvoiceId based on previous read!
    });

    // 3. Create Invoice Items & Restore Stock
    const invoiceItemsCollection = database.get<InvoiceItem>('invoice_items');
    const productsCollection = database.get<Product>('products');

    for (const item of items) {
      // Create Return Item
      await invoiceItemsCollection.create(invItem => {
        invItem.invoice.set(returnInvoice);
        invItem.productId = item.productId;
        invItem.productName = item.name;
        invItem.qty = item.qty;
        invItem.unitPrice = item.unitPrice;
        invItem.costPrice = 0; 
        invItem.total = item.qty * item.unitPrice;
        invItem.taxRate = 0;
        invItem.discount = 0;
        invItem.notes = `Returned from ${originalInvoice.invoiceNo}`;
      });

      // Restore Stock
      try {
        const product = await productsCollection.find(item.productId);
        await product.update(p => {
          p.stockQty = (p.stockQty || 0) + item.qty;
        });
      } catch (e) {
        console.warn(`Product ${item.productId} not found for restocking`);
      }
    }

    // 4. Handle Refund (Customer Balance or Payment Record)
    if (method === 'credit' && originalInvoice.customerId) {
      const customer = await database.get<Customer>('customers').find(originalInvoice.customerId);
      await customer.update(c => {
        // We owe the customer money, so we DECREASE their balance (if balance = what they owe us)
        // OR INCREASE their wallet credit. 
        // Logic from before: Balance = What they owe us.
        // So return -> reduce debt.
        c.balance -= totalRefundAmount;
      });
    } else if (method === 'cash') {
       // Record negative payment (Refund)
       const paymentsCollection = database.get<Payment>('payments');
       await paymentsCollection.create(pay => {
         pay.invoice.set(returnInvoice);
         pay.methodId = 'cash';
         pay.methodName = 'Refund (Cash)';
         pay.amount = -totalRefundAmount; // Negative to indicate outflow? Or just track it on return invoice.
         // Usually payments on return invoice are positive "Refunds".
         // Let's keep it positive but associated with a return invoice.
         pay.amount = totalRefundAmount;
         if (originalInvoice.customerId) pay.customerId = originalInvoice.customerId;
       });
    }
  });

  return returnInvoiceNo;
};
