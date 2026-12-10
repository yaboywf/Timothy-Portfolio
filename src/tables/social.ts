import { pgTable, pgEnum, text, uuid } from "drizzle-orm/pg-core";

export const socialPlatform = pgEnum("Social Platform", ["WhatsApp", "Instagram", "Email", "LinkedIn", "GitHub", "Facebook", "YouTube", "TikTok", "Telegram", "X"]);

export const socials = pgTable("Socials", {
    id: uuid("ID").primaryKey(),
    platform: socialPlatform("Platform").notNull().unique(),
    url: text("URL").notNull(),
});

export type Social = typeof socials.$inferSelect;
export type SocialPlatform = (typeof socialPlatform.enumValues)[number];
