import { getDb } from '../db';

export async function getProfile() {
  const db = await getDb();
  return db.getFirstAsync('SELECT * FROM profile WHERE id = ?', 'me');
}

export async function updateProfile(patch) {
  const db = await getDb();
  const current = await getProfile();
  const next = { ...current, ...patch, id: 'me' };
  await db.runAsync(
    `UPDATE profile SET
      fullName = ?, unit = ?, email = ?, phone = ?, moveInDate = ?, leaseEnd = ?,
      emergencyName = ?, emergencyPhone = ?, propertyManager = ?, gateCode = ?
     WHERE id = 'me'`,
    next.fullName, next.unit, next.email, next.phone, next.moveInDate, next.leaseEnd,
    next.emergencyName, next.emergencyPhone, next.propertyManager, next.gateCode
  );
  return getProfile();
}
