import { socialIcons } from "@/lib/social";
import { socialPlatform, type Social, type SocialPlatform } from "@/tables";
import { For } from "solid-js";
import styles from "@/app/admin/admin.module.css";

type Props = {
    value: Social[];
    onChange: (value: Social[]) => void;
};

export default function SocialEditor(props: Props) {
    function getUrl(platform: SocialPlatform) {
        return props.value.find((item) => item.platform === platform)?.url ?? "";
    }

    function updateUrl(platform: SocialPlatform, url: string) {
        const existing = props.value.find((item) => item.platform === platform);

        if (existing) {
            props.onChange(props.value.map((item) => (item.platform === platform ? { ...item, url } : item)));

            return;
        }

        props.onChange([
            ...props.value,
            {
                id: crypto.randomUUID(),
                platform,
                url,
            },
        ]);
    }

    return (
        <>
            <p class={styles.editorHint}>Leave a URL empty to hide its social icon.</p>

            <For each={socialPlatform.enumValues}>
                {(platform) => (
                    <label class={styles.formGroup}>
                        <span>
                            <i class={socialIcons[platform]} />
                            {platform}
                        </span>

                        <input
                            type={platform === "Email" ? "email" : "text"}
                            value={getUrl(platform)}
                            placeholder={platform === "Email" ? "Enter email address" : "Enter URL or supported @username"}
                            onInput={(event) => updateUrl(platform, event.currentTarget.value)}
                        />
                    </label>
                )}
            </For>
        </>
    );
}
