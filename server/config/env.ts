import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  appUrl: string;
  corsOrigins: string[];
  geminiApiKey: string | null;
  geminiModel: string;
  firebaseProjectId: string | null;
  firebaseClientEmail: string | null;
  firebasePrivateKey: string | null;
  firebaseServiceAccountJson: string | null;
  isFirebaseAdminConfigured: boolean;
  isFirebaseClientConfigured: boolean;
  isGeminiConfigured: boolean;
}

function cleanEnvValue(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'MY_APP_URL' ||
    trimmed.startsWith('your_') ||
    trimmed.includes('your-project-id')
  ) {
    return null;
  }
  return trimmed;
}

export function loadServerConfig(): ServerConfig {
  const nodeEnv =
    process.env.NODE_ENV === 'production'
      ? 'production'
      : process.env.NODE_ENV === 'test'
        ? 'test'
        : 'development';

  const port = Number(process.env.PORT) || 3000;
  const appUrl = cleanEnvValue(process.env.APP_URL) || `http://localhost:${port}`;
  const corsRaw = cleanEnvValue(process.env.CORS_ORIGIN) || appUrl;
  const corsOrigins = corsRaw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const geminiApiKey = cleanEnvValue(process.env.GEMINI_API_KEY);
  const geminiModel = cleanEnvValue(process.env.GEMINI_MODEL) || 'gemini-2.5-flash';

  const firebaseProjectId =
    cleanEnvValue(process.env.FIREBASE_PROJECT_ID) ||
    cleanEnvValue(process.env.VITE_FIREBASE_PROJECT_ID);
  const firebaseClientEmail = cleanEnvValue(process.env.FIREBASE_CLIENT_EMAIL);
  const rawPrivateKey = cleanEnvValue(process.env.FIREBASE_PRIVATE_KEY);
  const firebasePrivateKey = rawPrivateKey ? rawPrivateKey.replace(/\\n/g, '\n') : null;
  const firebaseServiceAccountJson = cleanEnvValue(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);

  const isFirebaseAdminConfigured = Boolean(
    firebaseServiceAccountJson || (firebaseProjectId && firebaseClientEmail && firebasePrivateKey)
  );

  const isFirebaseClientConfigured = Boolean(
    cleanEnvValue(process.env.VITE_FIREBASE_API_KEY) &&
      cleanEnvValue(process.env.VITE_FIREBASE_PROJECT_ID)
  );

  return {
    nodeEnv,
    port,
    appUrl,
    corsOrigins,
    geminiApiKey,
    geminiModel,
    firebaseProjectId,
    firebaseClientEmail,
    firebasePrivateKey,
    firebaseServiceAccountJson,
    isFirebaseAdminConfigured,
    isFirebaseClientConfigured,
    isGeminiConfigured: Boolean(geminiApiKey),
  };
}

export const serverConfig = loadServerConfig();
