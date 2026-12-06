import {
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  writeBatch,
  Unsubscribe,
} from 'firebase/firestore';
import { db, isFirebaseConfigured } from '../lib/firebase';

export const COLLECTIONS = {
  USERS: 'users',
  INSTITUTION: 'institution',
  DEPARTMENTS: 'departments',
  PROGRAMS: 'programs',
  STUDENTS: 'students',
  FACULTY: 'faculty',
  ACTIVITIES: 'activities',
  ACHIEVEMENTS: 'achievements',
  EVIDENCE: 'evidence',
  DOCUMENTS: 'documents',
  VERIFICATION_REQUESTS: 'verificationRequests',
  APPROVALS: 'approvals',
  EVENTS: 'events',
  ACCREDITATION_EVIDENCE: 'accreditationEvidence',
  CRITERIA_METRICS: 'criteriaMetrics',
  COMPLIANCE_ITEMS: 'complianceItems',
  NOTIFICATIONS: 'notifications',
  AUDIT_LOGS: 'auditLogs',
  REPORTS: 'reports',
} as const;

export type CollectionName = (typeof COLLECTIONS)[keyof typeof COLLECTIONS];

function stripUndefined<T extends Record<string, unknown>>(obj: T): T {
  const cleaned: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) {
      cleaned[k] = v;
    }
  }
  return cleaned as T;
}

export async function fetchCollection<T extends { id: string }>(
  collectionName: CollectionName
): Promise<T[]> {
  if (!isFirebaseConfigured || !db) return [];
  const snap = await getDocs(collection(db, collectionName));
  return snap.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
}

export function subscribeToCollection<T extends { id: string }>(
  collectionName: CollectionName,
  onData: (items: T[]) => void,
  onError?: (err: Error) => void
): Unsubscribe {
  if (!isFirebaseConfigured || !db) {
    return () => {};
  }
  return onSnapshot(
    collection(db, collectionName),
    (snapshot) => {
      const items = snapshot.docs.map((d) => ({ ...d.data(), id: d.id }) as T);
      onData(items);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function upsertDocument<T extends { id: string }>(
  collectionName: CollectionName,
  record: T
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  const ref = doc(db, collectionName, record.id);
  await setDoc(ref, stripUndefined(record as unknown as Record<string, unknown>), { merge: true });
}

export async function removeDocument(
  collectionName: CollectionName,
  id: string
): Promise<void> {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, collectionName, id));
}

export async function seedCollectionIfEmpty<T extends { id: string }>(
  collectionName: CollectionName,
  records: T[]
): Promise<boolean> {
  if (!isFirebaseConfigured || !db || records.length === 0) return false;
  const existing = await getDocs(collection(db, collectionName));
  if (!existing.empty) return false;

  const batch = writeBatch(db);
  for (const item of records) {
    const ref = doc(db, collectionName, item.id);
    batch.set(ref, stripUndefined(item as unknown as Record<string, unknown>));
  }
  await batch.commit();
  return true;
}
