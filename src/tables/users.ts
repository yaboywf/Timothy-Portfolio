import { pgTable, text } from "drizzle-orm/pg-core";

export const users = pgTable("Users", {
    email: text("Email").primaryKey().notNull(),
});

export type User = typeof users.$inferSelect;