import type { SocialPlatform } from "@/tables/social";

export const socialIcons = {
    WhatsApp: "fa-brands fa-whatsapp",
    Instagram: "fa-brands fa-instagram",
    Email: "fa-regular fa-envelope",
    LinkedIn: "fa-brands fa-linkedin",
    GitHub: "fa-brands fa-github",
    Facebook: "fa-brands fa-facebook",
    YouTube: "fa-brands fa-youtube",
    TikTok: "fa-brands fa-tiktok",
    Telegram: "fa-brands fa-telegram",
    X: "fa-brands fa-x-twitter",
} satisfies Record<SocialPlatform, string>;

export function getSocialUrl(platform: SocialPlatform, value: string): string {
    const url = value.trim();

    if (!url) return "";

    if (platform === "Email") {
        return `mailto:${url.replace(/^mailto:/i, "")}`;
    }

    if (url.startsWith("@")) {
        const username = url.slice(1);

        switch (platform) {
            case "Telegram":
                return `https://t.me/${username}`;

            case "X":
                return `https://x.com/${username}`;

            case "Instagram":
                return `https://www.instagram.com/${username}`;

            case "GitHub":
                return `https://github.com/${username}`;

            case "TikTok":
                return `https://www.tiktok.com/@${username}`;

            case "YouTube":
                return `https://www.youtube.com/@${username}`;
        }
    }

    return url;
}
