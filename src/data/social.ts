"use server";

import { sql } from "drizzle-orm";
import { getDatabase } from "@/lib/db";
import { socials } from "@/tables";

export async function getSocials() {
    const db = await getDatabase();

    try {
        return await db
            .select()
            .from(socials)
            .where(sql`trim(${socials.url}) <> ''`);
    } catch (error) {
        console.error("Socials query failed:", error);

        if (error instanceof Error) {
            console.error("Database cause:", error.cause);
        }

        throw error;
    } finally {
        await db.$client.end();
    }
}