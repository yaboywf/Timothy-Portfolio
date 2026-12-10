import { pgTable, text, uuid, varchar, timestamp, pgEnum } from "drizzle-orm/pg-core";

export const type = pgEnum("Type", ["Project", "Work", "Hobby", "Education"]);

export const projects = pgTable("Projects", {
    id: uuid("ID").defaultRandom().primaryKey().notNull(),
    title: varchar("Title").notNull(),
    picture: varchar("Picture").notNull(),
    description: text("Description"),
    type: type("Type").notNull(),
    created: timestamp("Created", { withTimezone: true, mode: "string" }).defaultNow(),
});

export type Project = typeof projects.$inferSelect;
