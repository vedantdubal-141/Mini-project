import * as SQLite from 'expo-sqlite';
import * as FileSystem from 'expo-file-system/legacy';
import { Asset } from 'expo-asset';
import { SCHEMA_SQL } from './schema';
import { MOCK_ISSUES } from '../constants/mockIssues';
import { DEMO_ASSETS } from '../constants/demoAssets';
import { DEFAULT_PROFILE } from '../constants/profile';

let initPromise;
let database;

async function localDemoUri(key) {
  const module = DEMO_ASSETS[key];
  if (!module || !FileSystem.documentDirectory) return null;

  const dir = `${FileSystem.documentDirectory}demo/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  const dest = `${dir}${key}.img`;
  const info = await FileSystem.getInfoAsync(dest);

  if (!info.exists) {
    const asset = Asset.fromModule(module);
    await asset.downloadAsync();
    await FileSystem.copyAsync({ from: asset.localUri, to: dest });
  }
  return dest;
}

async function seed(db) {
  const row = await db.getFirstAsync('SELECT COUNT(*) AS count FROM issues');
  if (row.count > 0) return;

  await db.withTransactionAsync(async () => {
    for (const issue of MOCK_ISSUES) {
      await db.runAsync(
        `INSERT INTO issues
          (id, title, description, category, severity, status, pinned, createdAt, updatedAt, closedAt, closureNote)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        issue._id, issue.title, issue.description, issue.category, issue.severity,
        issue.status, issue.pinned ? 1 : 0, issue.createdAt, issue.updatedAt,
        issue.closedAt, issue.closureNote
      );

      for (const media of issue.media || []) {
        const uri = await localDemoUri(media.asset);
        if (!uri) continue;
        await db.runAsync(
          `INSERT INTO media (id, issueId, uri, type, name, createdAt)
           VALUES (?, ?, ?, ?, ?, ?)`,
          media.id, issue._id, uri, media.type || 'image', media.asset || 'demo', issue.createdAt
        );
      }

      for (const event of issue.timeline || []) {
        await db.runAsync(
          `INSERT INTO timeline_events (id, issueId, type, note, status, timestamp)
           VALUES (?, ?, ?, ?, ?, ?)`,
          event.id, issue._id, event.type, event.note, event.status || null, event.timestamp
        );
      }
    }

    const p = DEFAULT_PROFILE;
    await db.runAsync(
      `INSERT INTO profile
        (id, fullName, unit, email, phone, moveInDate, leaseEnd, emergencyName, emergencyPhone, propertyManager, gateCode)
       VALUES ('me', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      p.fullName, p.unit, p.email, p.phone, p.moveInDate, p.leaseEnd,
      p.emergencyName, p.emergencyPhone, p.propertyManager, p.gateCode
    );
  });
}

export async function initDb() {
  if (!initPromise) {
    initPromise = (async () => {
      database = await SQLite.openDatabaseAsync('habitatledger.db');
      await database.execAsync(SCHEMA_SQL);
      await seed(database);
      return database;
    })();
  }
  return initPromise;
}

export async function getDb() {
  return database || initDb();
}
