"use server";

import { getDatabase } from "@/lib/db";
import { general, projects, type Project } from "@/tables";
import { inArray, eq, desc } from "drizzle-orm";

async function getCollection(type: Project["type"], titleLabel: string, subtitleLabel?: string) {
    const db = await getDatabase();

    try {
        const labels = subtitleLabel ? [titleLabel, subtitleLabel] : [titleLabel];

        const [records, items] = await Promise.all([
            db
                .select({
                    label: general.label,
                    text: general.text,
                })
                .from(general)
                .where(inArray(general.label, labels)),

            db.select().from(projects).where(eq(projects.type, type)).orderBy(desc(projects.created)),
        ]);

        const values = Object.fromEntries(records.map(({ label, text }) => [label, text]));

        return {
            title: values[titleLabel] ?? "",
            subtitle: subtitleLabel ? (values[subtitleLabel] ?? "") : "",
            items,
        };
    } finally {
        await db.$client.end();
    }
}

export async function getProjects() {
    return getCollection("Project", "Project Title", "Project Subtitle");
}

export async function getEducation() {
    return getCollection("Education", "Education Title", "Education Subtitle");
}

export async function getWork() {
    const { title, items } = await getCollection("Work", "Work Title");

    return { title, items };
}

export async function getHobbies() {
    const { title, items } = await getCollection("Hobby", "Hobby Title");

    return { title, items };
}
