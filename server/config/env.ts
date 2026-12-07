import dotenv from 'dotenv';

dotenv.config();

export interface ServerConfig {
  nodeEnv: 'development' | 'production' | 'test';
  port: number;
  appUrl: string;
  corsOrigins: string[];
  hasExplicitCorsOrigin: boolean;
  geminiApiKey: string | null;
  geminiModel: string;
  isGeminiConfigured: boolean;
}

function cleanEnvValue(value: string | undefined): string | null {
  if (!value) return null;
  const trimmed = value.trim();
  if (
    !trimmed ||
    trimmed === 'MY_GEMINI_API_KEY' ||
    trimmed === 'MY_APP_URL' ||
    trimmed.startsWith('your_')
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
  const vercelUrl = cleanEnvValue(process.env.VERCEL_URL);
  const defaultAppUrl = vercelUrl ? `https://${vercelUrl}` : `http://localhost:${port}`;
  const appUrl = cleanEnvValue(process.env.APP_URL) || defaultAppUrl;
  const explicitCors = cleanEnvValue(process.env.CORS_ORIGIN);
  const corsRaw = explicitCors || appUrl;
  const corsOrigins = corsRaw
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  const geminiApiKey = cleanEnvValue(process.env.GEMINI_API_KEY);
  const geminiModel = cleanEnvValue(process.env.GEMINI_MODEL) || 'gemini-2.5-flash';

  return {
    nodeEnv,
    port,
    appUrl,
    corsOrigins,
    hasExplicitCorsOrigin: Boolean(explicitCors),
    geminiApiKey,
    geminiModel,
    isGeminiConfigured: Boolean(geminiApiKey),
  };
}

export const serverConfig = loadServerConfig();
