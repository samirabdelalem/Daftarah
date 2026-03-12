import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';

export default class Customer extends Model {
  static table = 'customers';

  @text('name') name!: string;
  @text('phone') phone!: string;
  @text('email') email!: string;
  @text('type') type!: string;
  @field('credit_limit') creditLimit!: number;
  @field('balance') balance!: number;
  @field('loyalty_points') loyaltyPoints!: number;
  @field('discount_rate') discountRate!: number;
  @text('tax_number') taxNumber!: string;
  @text('address') address!: string;
  @text('notes') notes!: string;
  @field('is_active') isActive!: boolean;
  @readonly @date('created_at') createdAt!: number;
  @readonly @date('updated_at') updatedAt!: number;
}
