import { getDatabase } from "@/lib/db";
import { users } from "@/tables";
import { sql } from "drizzle-orm";

export async function isAuthorisedUser(email: string): Promise<boolean> {
    const db = await getDatabase();

    try {
        const [user] = await db
            .select({ email: users.email })
            .from(users)
            .where(sql`lower(${users.email}) = ${email.trim().toLowerCase()}`)
            .limit(1);

        return !!user;
    } finally {
        await db.$client.end();
    }
}