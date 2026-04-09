import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { config as loadEnv } from 'dotenv';
import { createApp } from './app.js';
import { getPublicRuntimeConfig, getRuntimeConfig } from './config.js';
import { FileRepository } from './repos/fileRepo.js';
import { SupabaseRepository } from './repos/supabaseRepo.js';

const runtimeDir = path.dirname(fileURLToPath(import.meta.url));
const backendDir = path.resolve(runtimeDir, '..');
const projectDir = path.resolve(backendDir, '..');

loadEnv({ path: path.join(projectDir, '.env') });
loadEnv({ path: path.join(backendDir, '.env'), override: true });

const runtimeConfig = getRuntimeConfig();

const port = runtimeConfig.port;
const dataDir = process.env.DATA_DIR
  ? path.resolve(process.cwd(), process.env.DATA_DIR)
  : path.resolve(process.cwd(), 'data');

const useSupabase =
  runtimeConfig.supabaseUrl.length > 0 && runtimeConfig.supabaseSecretKey.length > 0;

const repo = useSupabase
  ? new SupabaseRepository(runtimeConfig.supabaseUrl, runtimeConfig.supabaseSecretKey)
  : new FileRepository(dataDir);

if (repo instanceof FileRepository) {
  await repo.init();
}

const app = createApp(repo, {
  publicConfig: getPublicRuntimeConfig(),
  supabaseSecretKey: runtimeConfig.supabaseSecretKey,
  supabaseUrl: runtimeConfig.supabaseUrl,
});

app.listen(port, () => {
  console.log(
    `[recitura-backend] listening on http://localhost:${port} (${useSupabase ? 'supabase' : 'file'} repo)`
  );
});
