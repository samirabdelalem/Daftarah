import LokiJSAdapter from '@nozbe/watermelondb/adapters/lokijs';
import { schema } from './schema';

export const createAdapter = () => {
  console.log('Initializing LokiJS Adapter (Web)');
  
  // Check if IndexedDB is supported
  const isIndexedDBAvailable = 
    typeof window !== 'undefined' && 
    'indexedDB' in window && 
    window.indexedDB !== null;

  if (!isIndexedDBAvailable) {
    console.warn('IndexedDB is not available. Using in-memory database (data will be lost on reload).');
  }

  return new LokiJSAdapter({
    schema,
    useWebWorker: false,
    useIncrementalIndexedDB: isIndexedDBAvailable, // Only use if available
    onSetUpError: error => {
      console.error('LokiJS Database failed to load', error);
    },
    extraIncrementalIDBOptions: {
      onDidOverwrite: () => {
        // Called when the database was overwritten.
      },
      onversionchange: () => {
        // Called when a new version of the database is available.
      }
    }
  });
};
