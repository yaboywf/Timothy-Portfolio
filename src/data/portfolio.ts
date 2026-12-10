"use server";

import { parseCollection, uploadCollectionFiles, saveCollection } from "@/data/collection";
import { uploadFile } from "@/data/storage";
import { deleteUnusedFile } from "@/data/storage-cleanup";
import { requireAdmin } from "@/lib/auth";
import { getDatabase } from "@/lib/db";
import { sanitizeRichText } from "@/lib/sanitise";
import { validateSocialLinks } from "@/lib/social-validation";
import { general, socials, projects } from "@/tables";
import { eq, inArray, sql, desc } from "drizzle-orm";

type Database = Awaited<ReturnType<typeof getDatabase>>;
type Transaction = Parameters<Parameters<Database["transaction"]>[0]>[0];

const TEXT_FIELDS = [
    { key: "hero.subtitle", label: "Profile Subtitle", richText: true },
    { key: "about.title", label: "About Me Title", richText: false },
    { key: "about.description", label: "About Me Description", richText: true },
    { key: "education.title", label: "Education Title", richText: false },
    { key: "education.subtitle", label: "Education Subtitle", richText: false },
    { key: "work.title", label: "Work Title", richText: false },
    { key: "hobbies.title", label: "Hobbies Title", richText: false },
    { key: "projects.title", label: "Project Title", richText: false },
    { key: "projects.subtitle", label: "Project Subtitle", richText: false },
] as const;

const FILE_FIELDS = [
    { key: "hero.picture", label: "Profile Picture", type: "image" },
    { key: "hero.resume", label: "Resume", type: "pdf" },
    { key: "about.picture", label: "About Me Picture", type: "image" },
] as const;

const GENERAL_LABELS = [...TEXT_FIELDS.map((field) => field.label), ...FILE_FIELDS.map((field) => field.label)];

async function readPortfolio(db: Database | Transaction) {
    const [records, socialLinks, educationItems, workItems, hobbyItems, projectItems] = await Promise.all([
        db
            .select({
                label: general.label,
                text: general.text,
            })
            .from(general)
            .where(inArray(general.label, GENERAL_LABELS)),

        db
            .select()
            .from(socials)
            .where(sql`trim(${socials.url}) <> ''`),

        db.select().from(projects).where(eq(projects.type, "Education")).orderBy(desc(projects.created)),

        db.select().from(projects).where(eq(projects.type, "Work")).orderBy(desc(projects.created)),

        db.select().from(projects).where(eq(projects.type, "Hobby")).orderBy(desc(projects.created)),

        db.select().from(projects).where(eq(projects.type, "Project")).orderBy(desc(projects.created)),
    ]);

    const values = Object.fromEntries(records.map(({ label, text }) => [label, text]));

    return {
        hero: {
            subtitle: values["Profile Subtitle"] ?? "",
            picture: values["Profile Picture"] ?? "",
            resume: values["Resume"] ?? "",
            socials: socialLinks,
        },
        about: {
            title: values["About Me Title"] ?? "",
            picture: values["About Me Picture"] ?? "",
            description: values["About Me Description"] ?? "",
        },
        education: {
            title: values["Education Title"] ?? "",
            subtitle: values["Education Subtitle"] ?? "",
            items: educationItems,
        },
        work: {
            title: values["Work Title"] ?? "",
            items: workItems,
        },
        hobbies: {
            title: values["Hobbies Title"] ?? "",
            items: hobbyItems,
        },
        projects: {
            title: values["Project Title"] ?? "",
            subtitle: values["Project Subtitle"] ?? "",
            items: projectItems,
        },
    };
}

export async function getPortfolio() {
    await requireAdmin();

    const db = await getDatabase();

    try {
        return await readPortfolio(db);
    } finally {
        await db.$client.end();
    }
}

export async function savePortfolio(formData: FormData) {
    await requireAdmin();

    const updates: {
        label: string;
        text: string;
    }[] = [];

    const files: {
        label: string;
        file: File;
        type: "image" | "pdf";
    }[] = [];

    for (const field of TEXT_FIELDS) {
        const value = formData.get(field.key);

        if (value === null) continue;

        if (typeof value !== "string") {
            throw new Error(`Invalid ${field.label}`);
        }

        updates.push({
            label: field.label,
            text: field.richText ? sanitizeRichText(value) : value.trim(),
        });
    }

    for (const field of FILE_FIELDS) {
        const value = formData.get(field.key);

        if (value === null) continue;

        if (!(value instanceof File)) {
            throw new Error(`Invalid ${field.label}`);
        }

        files.push({
            label: field.label,
            file: value,
            type: field.type,
        });
    }

    const socialData = formData.get("hero.socials");

    if (socialData !== null && typeof socialData !== "string") {
        throw new Error("Invalid social links");
    }

    const socialLinks = typeof socialData === "string" ? validateSocialLinks(socialData) : undefined;

    const collections = [
        parseCollection(formData, "education", "Education"),
        parseCollection(formData, "work", "Work"),
        parseCollection(formData, "hobbies", "Hobby"),
        parseCollection(formData, "projects", "Project"),
    ].filter((collection) => collection !== undefined);

    const db = await getDatabase();

    const uploadedKeys: string[] = [];
    const replacedKeys = new Set<string>();

    try {
        for (const collection of collections) {
            await uploadCollectionFiles(collection, uploadedKeys);
        }

        for (const record of files) {
            const key = await uploadFile(record.file, record.type);

            uploadedKeys.push(key);

            updates.push({
                label: record.label,
                text: key,
            });
        }

        const savedPortfolio = await db.transaction(async (tx) => {
            const replacedLabels = files.map((record) => record.label);

            if (replacedLabels.length) {
                const previousFiles = await tx.select({ text: general.text }).from(general).where(inArray(general.label, replacedLabels)).for("update");

                for (const record of previousFiles) {
                    if (record.text) {
                        replacedKeys.add(record.text);
                    }
                }
            }

            for (const record of updates) {
                await tx
                    .insert(general)
                    .values(record)
                    .onConflictDoUpdate({
                        target: general.label,
                        set: { text: record.text },
                    });
            }

            if (socialLinks) {
                for (const social of socialLinks) {
                    await tx
                        .insert(socials)
                        .values({
                            id: crypto.randomUUID(),
                            platform: social.platform,
                            url: social.url,
                        })
                        .onConflictDoUpdate({
                            target: socials.platform,
                            set: { url: social.url },
                        });
                }
            }

            for (const collection of collections) {
                await saveCollection(tx, collection, replacedKeys);
            }

            return await readPortfolio(tx);
        });

        await cleanupFiles([...replacedKeys].filter((key) => !uploadedKeys.includes(key)));

        return savedPortfolio;
    } catch (error) {
        await cleanupFiles(uploadedKeys);

        console.error("Failed to save portfolio:", error);

        throw new Error("Unable to save portfolio changes");
    } finally {
        await db.$client.end();
    }
}

async function cleanupFiles(keys: string[]) {
    const results = await Promise.allSettled(keys.map((key) => deleteUnusedFile(key)));

    for (const result of results) {
        if (result.status === "rejected") {
            console.error("Failed to clean up file:", result.reason);
        }
    }
}
