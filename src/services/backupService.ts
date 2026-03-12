import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Platform } from 'react-native';
import { database } from '../database';

export class BackupService {
  // Local Backup
  async createLocalBackup(): Promise<string> {
    try {
      const collections = ['products', 'customers', 'invoices', 'invoice_items'];
      const backupData: any = {
        version: 1,
        timestamp: Date.now(),
        data: {}
      };

      for (const colName of collections) {
        const collection = database.get(colName);
        const records = await collection.query().fetch();
        backupData.data[colName] = records.map(r => r._raw);
      }

      const json = JSON.stringify(backupData);
      const filename = `SmartPOS_Backup_${new Date().toISOString().replace(/[:.]/g, '-')}.json`;

      if (Platform.OS === 'web') {
        // On Web, trigger a download
        const blob = new Blob([json], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = filename;
        a.click();
        URL.revokeObjectURL(url);
        return 'Download started';
      } else {
        // On Native
        const docDir = (FileSystem as any).documentDirectory;
        if (!docDir) {
          throw new Error('Document directory is not available');
        }
        const path = `${docDir}${filename}`;
        await FileSystem.writeAsStringAsync(path, json);
        return path;
      }
    } catch (error) {
      console.error('Backup failed:', error);
      throw error;
    }
  }

  async shareBackup(path: string): Promise<void> {
    if (Platform.OS === 'web') {
      alert('Backup downloaded to your computer.');
      return;
    }

    if (await Sharing.isAvailableAsync()) {
      await Sharing.shareAsync(path);
    }
  }

  // Google Drive (Placeholder - Requires Native Setup)
  async uploadToGoogleDrive(backupPath: string): Promise<void> {
    console.log('Uploading to Google Drive...', backupPath);
    alert('Google Drive Backup requires native configuration.');
  }
}

export const backupService = new BackupService();
