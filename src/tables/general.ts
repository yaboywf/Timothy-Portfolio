import { sql } from "drizzle-orm";
import { pgTable, text, unique, pgPolicy, uuid } from "drizzle-orm/pg-core";

export const general = pgTable(
    "General",
    {
        id: uuid("ID").defaultRandom().primaryKey().notNull(),
        label: text("Label"),
        text: text("Text"),
    },
    (table) => [
        unique("General_Label_key").on(table.label),
        unique("General_Text_key").on(table.text),
        pgPolicy("Enable read access for all users", { as: "permissive", for: "select", to: ["public"], using: sql`true` }),
        pgPolicy("Enable CRUD for authenticated users only", { as: "permissive", for: "all", to: ["authenticated"] }),
    ],
);
