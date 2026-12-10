import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import * as schema from "@/tables";

export async function getDatabase() {
    const connectionString = import.meta.env.DEV
        ? process.env.CLOUDFLARE_HYPERDRIVE_LOCAL_CONNECTION_STRING_TIMOTHY_DB
        : (await import("cloudflare:workers")).env.TIMOTHY_DB.connectionString;

    if (!connectionString) {
        throw new Error("Database connection string is missing");
    }

    const client = postgres(connectionString, {
        max: 5,
        prepare: true,
    });

    return drizzle(client, { schema });
}