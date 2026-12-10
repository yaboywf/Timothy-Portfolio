type ImageOptions = {
    maxWidth?: number;
    maxHeight?: number;
    quality?: number;
};

export async function optimiseImage(file: File, { maxWidth = 1920, maxHeight = 1920, quality = 0.85 }: ImageOptions = {}): Promise<File> {
    if (!file.type.startsWith("image/")) {
        throw new Error("Invalid image file");
    }

    const bitmap = await createImageBitmap(file);

    try {
        const scale = Math.min(maxWidth / bitmap.width, maxHeight / bitmap.height, 1);

        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));

        const canvas = document.createElement("canvas");

        canvas.width = width;
        canvas.height = height;

        const context = canvas.getContext("2d");

        if (!context) {
            throw new Error("Unable to initialise image processing");
        }

        context.imageSmoothingEnabled = true;
        context.imageSmoothingQuality = "high";

        context.drawImage(bitmap, 0, 0, width, height);

        const blob = await new Promise<Blob>((resolve, reject) => {
            canvas.toBlob(
                (blob) => {
                    if (!blob || blob.type !== "image/webp") {
                        reject(new Error("Unable to convert image to WebP"));
                        return;
                    }

                    resolve(blob);
                },
                "image/webp",
                quality,
            );
        });

        return new File([blob], `${file.name.replace(/\.[^.]+$/, "")}.webp`, {
            type: "image/webp",
            lastModified: Date.now(),
        });
    } finally {
        bitmap.close();
    }
}
