import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text, children } from '@nozbe/watermelondb/decorators';

export default class Invoice extends Model {
  static table = 'invoices';

  static associations = {
    invoice_items: { type: 'has_many', foreignKey: 'invoice_id' },
    payments: { type: 'has_many', foreignKey: 'invoice_id' },
  } as const;

  @text('invoice_no') invoiceNo!: string;
  @text('type') type!: string;
  @text('customer_id') customerId!: string;
  @text('supplier_id') supplierId!: string;
  @text('user_id') userId!: string;
  @field('subtotal') subtotal!: number;
  @field('discount_amount') discountAmount!: number;
  @field('tax_amount') taxAmount!: number;
  @field('total') total!: number;
  @field('paid_amount') paidAmount!: number;
  @field('remaining') remaining!: number;
  @text('status') status!: string;
  @text('notes') notes!: string;
  @text('ref_invoice_id') refInvoiceId!: string;
  @text('cash_session_id') cashSessionId!: string;
  @readonly @date('created_at') createdAt!: number;
  @readonly @date('updated_at') updatedAt!: number;

  @children('invoice_items') invoiceItems: any;
  @children('payments') payments: any;
}
