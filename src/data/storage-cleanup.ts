import { deleteFile } from "@/data/storage";
import { getDatabase } from "@/lib/db";
import { general, projects } from "@/tables";
import { eq } from "drizzle-orm";

export async function deleteUnusedFile(key: string) {
    if (!key.trim()) return;

    // Ignore external URLs and local assets.
    if (/^(https?:\/\/|data:|blob:|\/)/i.test(key)) {
        return;
    }

    const db = await getDatabase();

    try {
        const [generalReferences, projectReferences] = await Promise.all([
            db.select({ id: general.id }).from(general).where(eq(general.text, key)).limit(1),

            db.select({ id: projects.id }).from(projects).where(eq(projects.picture, key)).limit(1),
        ]);

        if (generalReferences.length > 0 || projectReferences.length > 0) {
            return;
        }

        await deleteFile(key);
    } finally {
        await db.$client.end();
    }
}
