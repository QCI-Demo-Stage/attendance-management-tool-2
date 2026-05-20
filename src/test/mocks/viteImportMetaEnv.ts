export function readViteString(key: "VITE_API_BASE_URL"): string | undefined {
  const value = process.env[key];
  return typeof value === "string" && value.length > 0 ? value : undefined;
}
