import { Model } from '@nozbe/watermelondb';
import { field, date, readonly, text } from '@nozbe/watermelondb/decorators';

export default class Category extends Model {
  static table = 'categories';

  @text('name') name!: string;
  @text('parent_id') parentId!: string;
  @text('icon') icon!: string;
  @text('color') color!: string;
  @field('sort_order') sortOrder!: number;
  @field('is_active') isActive!: boolean;
  @readonly @date('created_at') createdAt!: number;
}
