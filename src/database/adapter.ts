import SQLiteAdapter from '@nozbe/watermelondb/adapters/sqlite';
import { schema } from './schema';

export const createAdapter = () => {
  console.log('Initializing SQLite Adapter (Native)');
  return new SQLiteAdapter({
    schema,
    dbName: 'smartpos',
    jsi: true,
    onSetUpError: error => {
      console.error('SQLite Database failed to load', error);
    }
  });
};
