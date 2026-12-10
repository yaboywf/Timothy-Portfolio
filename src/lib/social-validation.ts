import { getSocialUrl } from "@/lib/social";
import { socialPlatform } from "@/tables";

export function validateSocialLinks(data: string) {
    const parsedSocials: unknown = JSON.parse(data);

    if (!Array.isArray(parsedSocials)) {
        throw new Error("Invalid social links");
    }

    return socialPlatform.enumValues.map((platform) => {
        const record = parsedSocials.find((item) => item?.platform === platform);

        const url = record?.url ?? "";

        if (typeof url !== "string") {
            throw new Error(`Invalid ${platform} URL`);
        }

        const trimmedUrl = url.trim();

        if (trimmedUrl) {
            if (platform === "Email") {
                const email = trimmedUrl.replace(/^mailto:/i, "");

                if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
                    throw new Error("Invalid email address");
                }

                return {
                    platform,
                    url: email,
                };
            }

            let parsed: URL;

            try {
                parsed = new URL(getSocialUrl(platform, trimmedUrl));
            } catch {
                throw new Error(`Invalid ${platform} URL: ${trimmedUrl}`);
            }

            if (!["https:", "http:"].includes(parsed.protocol)) {
                throw new Error(`Invalid ${platform} URL`);
            }
        }

        return {
            platform,
            url: trimmedUrl,
        };
    });
}
