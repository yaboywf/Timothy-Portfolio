import { useEditor } from "@/app/admin/EditorContext";
import { StorageImage } from "@/components/Image/StorageImage";
import { getHero } from "@/data/general";
import { socialIcons, getSocialUrl } from "@/lib/social";
import { getStorageUrl } from "@/lib/storage";
import { createMemo, For, Loading, Show } from "solid-js";
import Editable from "@/app/admin/Editable";
import styles from "@/app/content/content.module.css";
import TextView from "@/components/TextEditor/TextView";
import BlurText from "@/components/TextEffect/TextEffect";

export type HeroData = Awaited<ReturnType<typeof getHero>>;

type HeroContentProps = {
    data: HeroData;
};

export function HeroContent(props: HeroContentProps) {
    const editor = useEditor();

    const visibleSocials = createMemo(() => props.data.socials.filter((social) => social.url.trim() !== ""));

    return (
        <section class={styles.introduction}>
            <div class={styles.image_container}>
                <Editable
                    class={styles.image_editable}
                    field={{
                        section: "hero",
                        key: "picture",
                        label: "Profile Picture",
                        type: "image",
                    }}
                >
                    <StorageImage path={editor?.getPreview("hero", "picture") || props.data.picture} alt="Profile" class={styles.image} loading="eager" fetchpriority="high" />
                </Editable>
            </div>

            <div class={styles.container}>
                <BlurText text="Hello!" class={styles.subtitle} />

                <BlurText text="I'm Timothy Ho" class={styles.title} />

                <Editable
                    field={{
                        section: "hero",
                        key: "subtitle",
                        label: "Profile Subtitle",
                        type: "richtext",
                    }}
                >
                    <div data-color-mode="light">
                        <TextView html={props.data.subtitle} />
                    </div>
                </Editable>

                <Show when={editor || visibleSocials().length > 0}>
                    <Editable
                        field={{
                            section: "hero",
                            key: "socials",
                            label: "Social Links",
                            type: "social",
                        }}
                    >
                        <div class={styles.media_container}>
                            <For each={visibleSocials()}>
                                {(social) => (
                                    <a
                                        href={editor ? undefined : getSocialUrl(social.platform, social.url)}
                                        target={social.platform === "Email" ? undefined : "_blank"}
                                        rel="noopener noreferrer"
                                        aria-label={`Open ${social.platform}`}
                                    >
                                        <i class={socialIcons[social.platform]} />
                                    </a>
                                )}
                            </For>

                            <Show when={editor && visibleSocials().length === 0}>
                                <span>Add social links</span>
                            </Show>
                        </div>
                    </Editable>
                </Show>

                <Show when={editor || props.data.resume}>
                    <Editable
                        class={styles.resume_editable}
                        field={{
                            section: "hero",
                            key: "resume",
                            label: "Resume",
                            type: "file",
                        }}
                    >
                        <a class={styles.resume_button} href={editor ? undefined : getStorageUrl(props.data.resume)} target="_blank" rel="noopener noreferrer">
                            Download Resume
                        </a>
                    </Editable>
                </Show>
            </div>
        </section>
    );
}

export default function Hero() {
    const hero = createMemo(() => getHero());

    return (
        <Loading fallback={null}>
            <HeroContent data={hero()} />
        </Loading>
    );
}
