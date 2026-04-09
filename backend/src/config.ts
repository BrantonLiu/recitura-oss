export type PublicRuntimeConfig = {
  authEnabled: boolean;
  storageBucket: string;
  supabasePublishableKey: string;
  supabaseUrl: string;
};

function readEnv(name: string): string {
  return process.env[name]?.trim() ?? '';
}

export function getRuntimeConfig() {
  return {
    port: Number.parseInt(process.env.PORT ?? '8787', 10),
    dataDir: process.env.DATA_DIR ?? './data',
    supabaseUrl: readEnv('SUPABASE_URL'),
    supabasePublishableKey: readEnv('SUPABASE_PUBLISHABLE_KEY'),
    supabaseSecretKey: readEnv('SUPABASE_SECRET_KEY'),
    storageBucket: readEnv('SUPABASE_STORAGE_BUCKET') || 'user-assets',
  };
}

export function getPublicRuntimeConfig(): PublicRuntimeConfig {
  const runtimeConfig = getRuntimeConfig();

  return {
    authEnabled:
      runtimeConfig.supabaseUrl.length > 0 &&
      runtimeConfig.supabasePublishableKey.length > 0 &&
      runtimeConfig.supabaseSecretKey.length > 0,
    storageBucket: runtimeConfig.storageBucket,
    supabasePublishableKey: runtimeConfig.supabasePublishableKey,
    supabaseUrl: runtimeConfig.supabaseUrl,
  };
}
