import { uploadFile } from "@/data/storage";
import { sanitizeRichText } from "@/lib/sanitise";
import { projects, type Project } from "@/tables";
import { and, eq, inArray } from "drizzle-orm";
import type { getDatabase } from "@/lib/db";

type Database = Awaited<ReturnType<typeof getDatabase>>;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

type CollectionItem = {
    id: string;
    title: string;
    description: string;
};

type CollectionMutation = {
    type: Project["type"];
    created: CollectionItem[];
    updated: CollectionItem[];
    deleted: string[];
    files: Map<string, File>;
    pictures: Map<string, string>;
};

function isUUID(value: unknown): value is string {
    return typeof value === "string" && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
}

function validateItem(value: unknown): CollectionItem {
    if (!value || typeof value !== "object") {
        throw new Error("Invalid collection item");
    }

    const item = value as Record<string, unknown>;

    if (!isUUID(item.id) || typeof item.title !== "string" || typeof item.description !== "string") {
        throw new Error("Invalid collection item");
    }

    const title = item.title.trim();

    if (!title) {
        throw new Error("Collection item title is required");
    }

    return {
        id: item.id.toLowerCase(),
        title,
        description: sanitizeRichText(item.description),
    };
}

export function parseCollection(formData: FormData, section: string, type: Project["type"]): CollectionMutation | undefined {
    const raw = formData.get(`${section}.changes`);

    if (raw === null) return undefined;

    if (typeof raw !== "string") {
        throw new Error(`Invalid ${section} changes`);
    }

    const parsed = JSON.parse(raw);

    if (!parsed || !Array.isArray(parsed.created) || !Array.isArray(parsed.updated) || !Array.isArray(parsed.deleted)) {
        throw new Error(`Invalid ${section} changes`);
    }

    const created: CollectionItem[] = parsed.created.map(validateItem);
    const updated: CollectionItem[] = parsed.updated.map(validateItem);

    const deleted: string[] = parsed.deleted.map((id: unknown) => {
        if (!isUUID(id)) {
            throw new Error("Invalid collection item ID");
        }

        return id.toLowerCase();
    });

    const ids = [...created.map((item) => item.id), ...updated.map((item) => item.id), ...deleted];

    if (new Set(ids).size !== ids.length) {
        throw new Error("Duplicate collection item IDs");
    }

    const files = new Map<string, File>();

    for (const item of [...created, ...updated]) {
        const file = formData.get(`${section}.${item.id}.picture`);

        if (file === null) continue;

        if (!(file instanceof File)) {
            throw new Error("Invalid collection image");
        }

        files.set(item.id, file);
    }

    for (const item of created) {
        if (!files.has(item.id)) {
            throw new Error(`Image required for ${item.title}`);
        }
    }

    return {
        type,
        created,
        updated,
        deleted,
        files,
        pictures: new Map(),
    };
}

export async function uploadCollectionFiles(collection: CollectionMutation, uploadedKeys: string[]) {
    for (const [id, file] of collection.files) {
        const key = await uploadFile(file, "image");

        uploadedKeys.push(key);
        collection.pictures.set(id, key);
    }
}

export async function saveCollection(tx: Transaction, collection: CollectionMutation, replacedKeys: Set<string>) {
    const { type, created, updated, deleted, pictures } = collection;

    const existingIds = [...updated.map((item) => item.id), ...deleted];

    const existingItems = existingIds.length
        ? await tx
              .select({
                  id: projects.id,
                  picture: projects.picture,
              })
              .from(projects)
              .where(and(eq(projects.type, type), inArray(projects.id, existingIds)))
              .for("update")
        : [];

    const existing = new Map(existingItems.map((item) => [item.id, item.picture]));

    if (existing.size !== existingIds.length) {
        throw new Error("Collection records no longer exist");
    }

    for (const item of created) {
        const picture = pictures.get(item.id);

        if (!picture) {
            throw new Error("Missing collection image");
        }

        await tx.insert(projects).values({
            ...item,
            picture,
            type,
        });
    }

    for (const item of updated) {
        const previous = existing.get(item.id)!;
        const picture = pictures.get(item.id);

        if (picture && previous !== picture) {
            replacedKeys.add(previous);
        }

        await tx
            .update(projects)
            .set({
                title: item.title,
                description: item.description,
                ...(picture ? { picture } : {}),
            })
            .where(and(eq(projects.id, item.id), eq(projects.type, type)));
    }

    if (deleted.length) {
        for (const id of deleted) {
            replacedKeys.add(existing.get(id)!);
        }

        await tx.delete(projects).where(and(eq(projects.type, type), inArray(projects.id, deleted)));
    }
}
