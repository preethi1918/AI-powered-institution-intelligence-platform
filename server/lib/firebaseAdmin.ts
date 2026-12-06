import { initializeApp, getApps, cert, App } from 'firebase-admin/app';
import { getAuth, Auth } from 'firebase-admin/auth';
import { getFirestore, Firestore } from 'firebase-admin/firestore';
import { serverConfig } from '../config/env.js';

let initialized = false;

export function getFirebaseAdminApp(): App | null {
  if (!serverConfig.isFirebaseAdminConfigured) {
    return null;
  }

  const existingApps = getApps();
  if (existingApps.length > 0) {
    return existingApps[0];
  }

  if (!initialized) {
    try {
      if (serverConfig.firebaseServiceAccountJson) {
        const parsed = JSON.parse(serverConfig.firebaseServiceAccountJson);
        initializeApp({
          credential: cert(parsed),
          projectId: parsed.project_id || serverConfig.firebaseProjectId || undefined,
        });
      } else if (
        serverConfig.firebaseProjectId &&
        serverConfig.firebaseClientEmail &&
        serverConfig.firebasePrivateKey
      ) {
        initializeApp({
          credential: cert({
            projectId: serverConfig.firebaseProjectId,
            clientEmail: serverConfig.firebaseClientEmail,
            privateKey: serverConfig.firebasePrivateKey,
          }),
          projectId: serverConfig.firebaseProjectId,
        });
      }
      initialized = true;
    } catch (err) {
      console.error('[AI-IIP] Failed to initialize Firebase Admin SDK:', err);
      return null;
    }
  }

  return getApps()[0] || null;
}

export function getAdminAuth(): Auth | null {
  const app = getFirebaseAdminApp();
  return app ? getAuth(app) : null;
}

export function getAdminDb(): Firestore | null {
  const app = getFirebaseAdminApp();
  return app ? getFirestore(app) : null;
}
