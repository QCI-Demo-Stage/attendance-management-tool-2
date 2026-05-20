import { readViteString } from "@/config/viteImportMetaEnv";

export function resolveBaseUrl(): string {
  const raw = readViteString("VITE_API_BASE_URL");
  if (raw && raw.length > 0) {
    return raw.replace(/\/$/, "");
  }
  return "";
}
