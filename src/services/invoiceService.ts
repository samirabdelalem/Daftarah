import { database } from '../database';
import { PaymentData } from '../components/pos/PaymentModal';
import Invoice from '../database/models/Invoice';
import InvoiceItem from '../database/models/InvoiceItem';
import Payment from '../database/models/Payment';
import Product from '../database/models/Product';
import Customer from '../database/models/Customer';

interface CartItem {
  product: {
    id: string;
    name: string;
    price: number;
  };
  qty: number;
}

export const createInvoice = async (
  cartItems: CartItem[], 
  paymentData: PaymentData,
  total: number,
  userId: string = 'admin', // Placeholder
  customerId: string | null = null,
  type: 'sale' | 'purchase' | 'return_sale' | 'return_purchase' = 'sale'
) => {
  if (paymentData.method === 'credit' && !customerId) {
    throw new Error('Customer/Supplier is required for credit transactions');
  }

  const prefix = type === 'purchase' ? 'PUR-' : (type.includes('return') ? 'RET-' : 'INV-');
  const invoiceNo = `${prefix}${Date.now().toString().slice(-6)}`;
  let createdInvoice: Invoice;

  await database.write(async () => {
    // 1. Create Invoice Record
    const invoicesCollection = database.get<Invoice>('invoices');
    createdInvoice = await invoicesCollection.create(inv => {
      inv.invoiceNo = invoiceNo;
      inv.type = type;
      inv.userId = userId;
      if (customerId) inv.customerId = customerId;
      inv.subtotal = total; 
      inv.discountAmount = 0;
      inv.taxAmount = 0;
      inv.total = total;
      
      // For purchases/returns, the flow of money is different, but amount is absolute
      inv.paidAmount = paymentData.amountReceived; 
      inv.remaining = paymentData.method === 'credit' ? total : 0;
      inv.status = paymentData.method === 'credit' ? 'unpaid' : 'paid';
      if (paymentData.notes) inv.notes = paymentData.notes;
    });

    // 2. Create Invoice Items & Update Stock
    const invoiceItemsCollection = database.get<InvoiceItem>('invoice_items');
    const productsCollection = database.get<Product>('products');

    for (const item of cartItems) {
      let productRecord: Product | null = null;
      try {
        productRecord = await productsCollection.find(item.product.id);
      } catch (e) {
        console.warn(`Product ${item.product.id} not found`);
      }

      // Create Invoice Item
      await invoiceItemsCollection.create(invItem => {
        invItem.invoice.set(createdInvoice); // Set relation
        invItem.productId = item.product.id;
        invItem.productName = item.product.name;
        invItem.qty = item.qty;
        invItem.unitPrice = item.product.price;
        invItem.costPrice = productRecord ? productRecord.costPrice : 0; 
        invItem.total = item.product.price * item.qty;
        invItem.taxRate = 0;
        invItem.discount = 0;
      });

      // Update Stock Logic
      if (productRecord) {
        await productRecord.update(p => {
          if (type === 'sale' || type === 'return_purchase') {
             p.stockQty = (p.stockQty || 0) - item.qty;
          } else if (type === 'purchase' || type === 'return_sale') {
             p.stockQty = (p.stockQty || 0) + item.qty;
          }
        });
      }
    }

    // 3. Record Payment & Update Customer/Supplier Balance
    if (paymentData.method === 'credit' && customerId) {
      // Update Balance
      const customer = await database.get<Customer>('customers').find(customerId);
      await customer.update(c => {
        // Logic: 
        // Sale (Credit) -> Balance increases (They owe us)
        // Purchase (Credit) -> Balance increases (We owe them) - Assuming we track "Debt" as positive balance for Suppliers? 
        // Or if we mix them, usually Receivables are positive, Payables are negative.
        // Let's stick to: Balance = What they owe us.
        // So for Suppliers, if we buy on credit, Balance decreases (becomes negative, meaning we owe them).
        
        if (type === 'sale') {
           c.balance += total;
        } else if (type === 'purchase') {
           c.balance -= total; // We owe them, so their balance with us goes down (or negative)
        } else if (type === 'return_sale') {
           c.balance -= total; // We owe them refund, so reduce what they owe us
        } else if (type === 'return_purchase') {
           c.balance += total; // They owe us refund, so increase their balance (less negative)
        }
      });
    } else if (paymentData.amountReceived > 0) {
      const paymentsCollection = database.get<Payment>('payments');
      await paymentsCollection.create(pay => {
        pay.invoice.set(createdInvoice); // Set relation
        pay.methodId = paymentData.method; 
        pay.methodName = paymentData.method;
        pay.amount = paymentData.amountReceived;
        if (customerId) pay.customerId = customerId;
        // pay.createdAt is handled automatically
      });
    }
  });

  return invoiceNo;
};
