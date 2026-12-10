import { S3Client } from "@aws-sdk/client-s3";
import { ENV } from "varlock/env";

export function getStorageClient() {
    return new S3Client({
        endpoint: ENV.VITE_NEON_STORAGE_URL,
        region: ENV.NEON_STORAGE_REGION,
        forcePathStyle: true,
        credentials: {
            accessKeyId: ENV.NEON_STORAGE_ACCESS_KEY_ID,
            secretAccessKey: ENV.NEON_STORAGE_SECRET_ACCESS_KEY,
        },
    });
}