import {
  AwradBackupPayload,
  BACKUP_ALLOWED_KEYS,
  buildBackupPayload,
  computeBackupStats,
  parseAndValidateBackup,
  BackupParseResult,
  BackupStats,
} from '../utils/backup';
import { getLocalDateIso } from '../utils/quranLogic';
import { saveAndroidBackupFile } from './nativeBridge';
import { wirdService } from './wirdService';

function readAllowedSnapshot(): Record<string, string | null> {
  const snapshot: Record<string, string | null> = {};
  for (const key of BACKUP_ALLOWED_KEYS) {
    snapshot[key] = localStorage.getItem(key);
  }
  return snapshot;
}

export interface BackupExportResult {
  filename: string;
  viaNativePicker: boolean;
}

export const backupService = {
  getCurrentStats(): BackupStats {
    const map: Record<string, string> = {};
    for (const key of BACKUP_ALLOWED_KEYS) {
      const val = localStorage.getItem(key);
      if (typeof val === 'string') map[key] = val;
    }
    return computeBackupStats(map);
  },

  createPayload(): AwradBackupPayload {
    return buildBackupPayload(readAllowedSnapshot(), new Date().toISOString());
  },

  exportToFile(): BackupExportResult {
    const payload = this.createPayload();
    const json = JSON.stringify(payload, null, 2);
    const filename = `awrad-backup-${getLocalDateIso()}.json`;

    if (saveAndroidBackupFile(filename, json)) {
      return { filename, viaNativePicker: true };
    }

    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    return { filename, viaNativePicker: false };
  },

  parseFileText(rawText: string): BackupParseResult {
    return parseAndValidateBackup(rawText);
  },

  applyBackup(payload: AwradBackupPayload): void {
    for (const [key, val] of Object.entries(payload.data)) {
      localStorage.setItem(key, val);
    }
    // Notify active subscribers (wirdService, SettingsContext, and native prayer alarms)
    wirdService.saveConfig({});
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('awrad:settings-reload'));
      window.dispatchEvent(new CustomEvent('awrad:prayer-sync-needed'));
    }
  },
};
