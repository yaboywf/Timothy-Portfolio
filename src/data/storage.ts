import { getStorageClient } from "@/lib/s3";
import { PutObjectCommand, DeleteObjectCommand } from "@aws-sdk/client-s3";
import { ENV } from "varlock/env";

type FileType = "image" | "pdf";

const FILE_CONFIG = {
    image: {
        mimeType: "image/webp",
        extension: "webp",
        maxSize: 5 * 1024 * 1024,
    },
    pdf: {
        mimeType: "application/pdf",
        extension: "pdf",
        maxSize: 10 * 1024 * 1024,
    },
} as const;

async function validateFile(file: File, type: FileType) {
    const config = FILE_CONFIG[type];

    if (file.type !== config.mimeType) {
        throw new Error(`Invalid file type. Expected ${config.mimeType}`);
    }

    if (file.size === 0) {
        throw new Error("File is empty");
    }

    if (file.size > config.maxSize) {
        throw new Error(`File exceeds ${config.maxSize / 1024 / 1024} MB limit`);
    }

    const buffer = new Uint8Array(await file.arrayBuffer());
    const header = new TextDecoder().decode(buffer.subarray(0, 12));

    if (type === "image" && (!header.startsWith("RIFF") || header.slice(8, 12) !== "WEBP")) {
        throw new Error("Invalid WebP image");
    }

    if (type === "pdf" && !header.startsWith("%PDF-")) {
        throw new Error("Invalid PDF document");
    }

    return buffer;
}

export async function uploadFile(file: File, type: FileType) {
    const buffer = await validateFile(file, type);
    const config = FILE_CONFIG[type];

    const key = `${crypto.randomUUID()}.${config.extension}`;

    const client = getStorageClient();

    try {
        await client.send(
            new PutObjectCommand({
                Bucket: ENV.VITE_NEON_STORAGE_BUCKET,
                Key: key,
                Body: buffer,
                ContentType: config.mimeType,
                ContentLength: buffer.byteLength,
                CacheControl: "public, max-age=31536000, immutable",
            }),
        );

        return key;
    } finally {
        client.destroy();
    }
}

export async function deleteFile(key: string) {
    if (!key.trim()) return;

    const client = getStorageClient();

    try {
        await client.send(
            new DeleteObjectCommand({
                Bucket: ENV.VITE_NEON_STORAGE_BUCKET,
                Key: key,
            }),
        );
    } finally {
        client.destroy();
    }
}
