"use server";

import { getDatabase } from "@/lib/db";
import { general, socials } from "@/tables";
import { eq, inArray, sql } from "drizzle-orm";

export async function getGeneral(label: string) {
    const db = await getDatabase();

    try {
        const [record] = await db.select({ text: general.text }).from(general).where(eq(general.label, label)).limit(1);

        return record?.text ?? "";
    } finally {
        await db.$client.end();
    }
}

export async function getHero() {
    const db = await getDatabase();

    try {
        const [records, socialLinks] = await Promise.all([
            db
                .select({
                    label: general.label,
                    text: general.text,
                })
                .from(general)
                .where(inArray(general.label, ["Profile Subtitle", "Profile Picture", "Resume"])),

            db
                .select()
                .from(socials)
                .where(sql`trim(${socials.url}) <> ''`),
        ]);

        const values = Object.fromEntries(records.map(({ label, text }) => [label, text]));

        return {
            subtitle: values["Profile Subtitle"] ?? "",
            picture: values["Profile Picture"] ?? "",
            resume: values["Resume"] ?? "",
            socials: socialLinks,
        };
    } finally {
        await db.$client.end();
    }
}

export async function getAbout() {
    const db = await getDatabase();

    try {
        const records = await db
            .select({
                label: general.label,
                text: general.text,
            })
            .from(general)
            .where(inArray(general.label, ["About Me Title", "About Me Picture", "About Me Description"]));

        const values = Object.fromEntries(records.map(({ label, text }) => [label, text]));

        return {
            title: values["About Me Title"] ?? "",
            picture: values["About Me Picture"] ?? "",
            description: values["About Me Description"] ?? "",
        };
    } finally {
        await db.$client.end();
    }
}
