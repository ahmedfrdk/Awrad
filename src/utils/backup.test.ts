import assert from 'node:assert/strict';
import test from 'node:test';
import { BACKUP_FORMAT, buildBackupPayload, parseAndValidateBackup } from './backup.ts';

test('buildBackupPayload exports only whitelisted user keys', () => {
  const payload = buildBackupPayload(
    {
      awrad_wird_page_v2: '387',
      awrad_quran_bookmarks: JSON.stringify([{ page: 12, surahNumber: 2, surahName: 'البقرة', juz: 1, createdAt: 'x' }]),
      secret_unrelated_key: 'should-not-leak',
    },
    '2026-12-26T00:00:00.000Z'
  );
  assert.equal(payload.format, BACKUP_FORMAT);
  assert.equal(payload.data.awrad_wird_page_v2, '387');
  assert.equal('secret_unrelated_key' in payload.data, false);
});

test('parseAndValidateBackup accepts valid backup and computes accurate stats', () => {
  const raw = JSON.stringify({
    format: BACKUP_FORMAT,
    exportedAt: '2026-12-26T00:00:00.000Z',
    data: {
      awrad_wird_page_v2: '293',
      awrad_wird_completed_khatms_v2: '2',
      awrad_quran_bookmarks: JSON.stringify([{ page: 293 }]),
      wird_highlights_v1: JSON.stringify([
        { id: '18_1', color: 0, note: 'تدبر' },
        { id: '18_2', color: 0xd9b96d, note: '' },
        { id: '18_3', color: 0x3b9d86, note: 'فائدة' },
      ]),
      awrad_wird_history_v2: JSON.stringify({ '2026-12-25': { pages: [290] }, '2026-12-26': { pages: [291] } }),
      user_custom_azkar: JSON.stringify([{ category: 'أذكاري', array: [{ text: 'سبحان الله', count: 3 }] }]),
      favorite_hadiths: JSON.stringify([{ text: 'إنما الأعمال بالنيات', source: 'الأربعون النووية', number: 1 }]),
      awrad_hadith_font_size: '22',
      ignored_key: 'drop-me',
    },
  });
  const res = parseAndValidateBackup(raw);
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal('ignored_key' in res.payload.data, false);
  assert.equal(res.payload.data.awrad_hadith_font_size, '22');
  assert.deepEqual(res.stats, {
    bookmarksCount: 1,
    notesCount: 2,
    highlightsCount: 2,
    historyDaysCount: 2,
    wirdPage: 293,
    completedKhatms: 2,
    customAzkarCount: 1,
    favoriteHadithsCount: 1,
  });
});

test('parseAndValidateBackup rejects malformed JSON and wrong format', () => {
  assert.equal(parseAndValidateBackup('{not-json').ok, false);
  assert.equal(parseAndValidateBackup(JSON.stringify({ format: 'other', data: {} })).ok, false);
  assert.equal(parseAndValidateBackup(JSON.stringify({ format: BACKUP_FORMAT, data: {} })).ok, false);
});

test('backup preserves theme mode, notification toggle, and Quran font settings', () => {
  const payload = buildBackupPayload({
    awrad_theme_mode: 'dark',
    notifications_enabled: 'false',
    awrad_quran_font_id: 'uthman',
    awrad_quran_font_size: '32',
    last_reciter_id: 'alafasy',
    tasbeeh_vib: 'false',
    awrad_azkar_progress_v1: JSON.stringify({ sabah: { 0: 1 } }),
    awrad_selected_alarm_sound: 'adhan_2',
  });
  const res = parseAndValidateBackup(JSON.stringify(payload));
  assert.equal(res.ok, true);
  if (!res.ok) return;
  assert.equal(res.payload.data.awrad_theme_mode, 'dark');
  assert.equal(res.payload.data.notifications_enabled, 'false');
  assert.equal(res.payload.data.awrad_quran_font_id, 'uthman');
  assert.equal(res.payload.data.awrad_quran_font_size, '32');
  assert.equal(res.payload.data.last_reciter_id, 'alafasy');
  assert.equal(res.payload.data.tasbeeh_vib, 'false');
  assert.equal(res.payload.data.awrad_azkar_progress_v1, JSON.stringify({ sabah: { 0: 1 } }));
  assert.equal(res.payload.data.awrad_selected_alarm_sound, 'adhan_2');
});
