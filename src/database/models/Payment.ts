import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text, relation } from '@nozbe/watermelondb/decorators';
import Invoice from './Invoice';

export default class Payment extends Model {
  static table = 'payments';

  static associations = {
    invoices: { type: 'belongs_to', key: 'invoice_id' },
  } as const;

  @relation('invoices', 'invoice_id') invoice!: Invoice;
  @text('customer_id') customerId!: string;
  @text('supplier_id') supplierId!: string;
  @text('method_id') methodId!: string;
  @text('method_name') methodName!: string;
  @field('amount') amount!: number;
  @text('reference') reference!: string;
  @text('cash_session_id') cashSessionId!: string;
  @text('notes') notes!: string;
  @readonly @date('created_at') createdAt!: number;
}
