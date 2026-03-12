import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';

export default class PaymentMethod extends Model {
  static table = 'payment_methods';

  @text('name') name!: string;
  @text('name_en') nameEn!: string;
  @text('icon') icon!: string;
  @text('type') type!: string;
  @field('is_active') isActive!: boolean;
  @field('sort_order') sortOrder!: number;
  @readonly @date('created_at') createdAt!: number;
}
