import { getDb } from '../db';

function shape(issue, media, events) {
  return {
    ...issue,
    _id: issue.id,
    pinned: !!issue.pinned,
    closureProof: [],
    media: media
      .filter((m) => m.issueId === issue.id)
      .map((m) => ({ id: m.id, url: m.uri, type: m.type, name: m.name })),
    timeline: events
      .filter((e) => e.issueId === issue.id)
      .sort((a, b) => a.timestamp.localeCompare(b.timestamp))
      .map((e) => ({ ...e })),
  };
}

async function load(db) {
  const issues = await db.getAllAsync('SELECT * FROM issues ORDER BY createdAt DESC');
  const media = await db.getAllAsync('SELECT * FROM media');
  const events = await db.getAllAsync('SELECT * FROM timeline_events');
  return { issues, media, events };
}

export async function listIssues() {
  const db = await getDb();
  const { issues, media, events } = await load(db);
  return issues.map((i) => shape(i, media, events));
}

export async function getIssue(id) {
  const db = await getDb();
  const issue = await db.getFirstAsync('SELECT * FROM issues WHERE id = ?', id);
  if (!issue) return null;
  const media = await db.getAllAsync('SELECT * FROM media WHERE issueId = ?', id);
  const events = await db.getAllAsync('SELECT * FROM timeline_events WHERE issueId = ?', id);
  return shape(issue, media, events);
}

export async function createIssue(data) {
  const db = await getDb();
  const id = data.id || `issue-${Date.now()}`;
  const now = new Date().toISOString();

  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `INSERT INTO issues
        (id, title, description, category, severity, status, pinned, createdAt, updatedAt, closedAt, closureNote)
       VALUES (?, ?, ?, ?, ?, 'open', 0, ?, ?, NULL, NULL)`,
      id, data.title, data.description || '', data.category || '', data.severity || 'medium', now, now
    );

    for (const media of data.media || []) {
      const uri = media.url || media.uri;
      if (!uri) continue;
      await db.runAsync(
        `INSERT INTO media (id, issueId, uri, type, name, createdAt)
         VALUES (?, ?, ?, ?, ?, ?)`,
        media.id || `media-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        id, uri, media.type || 'image', media.name || 'photo', now
      );
    }

    await db.runAsync(
      `INSERT INTO timeline_events (id, issueId, type, note, status, timestamp)
       VALUES (?, ?, 'created', 'Issue logged by tenant', 'open', ?)`,
      `event-${Date.now()}`, id, now
    );
  });

  return getIssue(id);
}

export async function updateStatus(id, status) {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      'UPDATE issues SET status = ?, updatedAt = ? WHERE id = ?',
      status, now, id
    );
    await db.runAsync(
      `INSERT INTO timeline_events (id, issueId, type, note, status, timestamp)
       VALUES (?, ?, 'status_changed', ?, ?, ?)`,
      `event-${Date.now()}`, id, `Status changed to ${status}`, status, now
    );
  });
  return getIssue(id);
}

export async function closeIssue(id, closureNote, closureProof = []) {
  const db = await getDb();
  const now = new Date().toISOString();
  await db.withTransactionAsync(async () => {
    await db.runAsync(
      `UPDATE issues SET status = 'closed', closedAt = ?, closureNote = ?, updatedAt = ? WHERE id = ?`,
      now, closureNote || '', now, id
    );
    for (const proof of closureProof) {
      const uri = proof.url || proof.uri;
      if (!uri) continue;
      await db.runAsync(
        `INSERT INTO media (id, issueId, uri, type, name, createdAt)
         VALUES (?, ?, ?, 'proof', ?, ?)`,
        proof.id || `proof-${Date.now()}`, id, uri, proof.name || 'proof', now
      );
    }
    await db.runAsync(
      `INSERT INTO timeline_events (id, issueId, type, note, status, timestamp)
       VALUES (?, ?, 'closed', ?, 'closed', ?)`,
      `event-${Date.now()}`, id, closureNote ? `Resolved: ${closureNote}` : 'Issue marked resolved', now
    );
  });
  return getIssue(id);
}

export async function togglePin(id) {
  const db = await getDb();
  await db.runAsync(
    'UPDATE issues SET pinned = CASE pinned WHEN 1 THEN 0 ELSE 1 END WHERE id = ?',
    id
  );
  return getIssue(id);
}

export async function deleteIssue(id) {
  const db = await getDb();
  await db.withTransactionAsync(async () => {
    await db.runAsync('DELETE FROM media WHERE issueId = ?', id);
    await db.runAsync('DELETE FROM timeline_events WHERE issueId = ?', id);
    await db.runAsync('DELETE FROM issues WHERE id = ?', id);
  });
}

export async function getStats() {
  const issues = await listIssues();
  return {
    total: issues.length,
    open: issues.filter((i) => i.status === 'open').length,
    inProgress: issues.filter((i) => i.status === 'in_progress').length,
    closed: issues.filter((i) => i.status === 'closed').length,
    critical: issues.filter((i) => i.severity === 'critical' && i.status !== 'closed').length,
  };
}
