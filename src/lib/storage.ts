import { ENV } from "varlock/env";

export function getStorageUrl(path: string): string {
    if (!path) return "";

    if (/^(https?:\/\/|data:|blob:|\/)/.test(path)) {
        return path;
    }

    const key = path.split("/").map(encodeURIComponent).join("/");

    return `${ENV.VITE_NEON_STORAGE_URL}/${ENV.VITE_NEON_STORAGE_BUCKET}/${key}`;
}
