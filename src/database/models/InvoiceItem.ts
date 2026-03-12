import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text, relation } from '@nozbe/watermelondb/decorators';
import Invoice from './Invoice';

export default class InvoiceItem extends Model {
  static table = 'invoice_items';

  static associations = {
    invoices: { type: 'belongs_to', key: 'invoice_id' },
    products: { type: 'belongs_to', key: 'product_id' },
  } as const;

  @relation('invoices', 'invoice_id') invoice!: Invoice;
  @relation('products', 'product_id') product!: any;

  @text('product_id') productId!: string;
  @text('product_name') productName!: string;
  @field('qty') qty!: number;
  @field('unit_price') unitPrice!: number;
  @field('cost_price') costPrice!: number;
  @field('discount') discount!: number;
  @field('tax_rate') taxRate!: number;
  @field('total') total!: number;
  @text('notes') notes!: string;
  @readonly @date('created_at') createdAt!: number;
}
