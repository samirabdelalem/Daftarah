import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';

export default class Product extends Model {
  static table = 'products';

  @text('barcode') barcode!: string;
  @text('name') name!: string;
  @text('name_en') nameEn!: string;
  @text('category_id') categoryId!: string;
  @field('cost_price') costPrice!: number;
  @field('sell_price') sellPrice!: number;
  @field('wholesale_price') wholesalePrice!: number;
  @field('vip_price') vipPrice!: number;
  @field('stock_qty') stockQty!: number;
  @field('min_stock') minStock!: number;
  @field('max_stock') maxStock!: number;
  @text('unit') unit!: string;
  @text('image_uri') imageUri!: string;
  @date('expiry_date') expiryDate!: number;
  @text('location') location!: string;
  @field('tax_rate') taxRate!: number;
  @field('is_active') isActive!: boolean;
  @field('is_composite') isComposite!: boolean;
  @readonly @date('created_at') createdAt!: number;
  @readonly @date('updated_at') updatedAt!: number;
}
